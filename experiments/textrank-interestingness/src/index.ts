import "dotenv/config";
import OpenAI from "openai";
import { writeFileSync, mkdirSync } from "fs";
import { dirname } from "path";

import { iterStatements } from "./data";

const openai = new OpenAI({
	apiKey: process.env.OPENAI_API_KEY,
});

function cosineSimilarity(a: number[], b: number[]): number {
	const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
	const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
	const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
	return dotProduct / (magnitudeA * magnitudeB);
}

function textRank(similarities: number[][]): number[] {
	const n = similarities.length;
	const scores = new Array(n).fill(1 / n);
	const d = 0.85; // Damping factor
	const maxIterations = 100;
	for (let iter = 0; iter < maxIterations; iter++) {
		const newScores = new Array(n).fill((1 - d) / n);
		for (let i = 0; i < n; i++) {
			for (let j = 0; j < similarities[i].length; j++) {
				const sim = similarities[i][j];
				const idx = j > i ? j + 1 : j;
				const sumSim = similarities[idx].reduce((sum, val) => sum + val, 0);
				if (sumSim > 0) {
					newScores[i] += (d * sim * scores[idx]) / sumSim;
				}
			}
		}
		scores.splice(0, n, ...newScores);
	}
	return scores;
}

interface RankedStatement {
	rank: number;
	score: number;
	statement: string;
}

function formatConsoleOutput(ranked: RankedStatement[]): void {
	console.log("\n=== Ranked Statements by Interestingness ===\n");
	const maxStatementLength = 70;

	for (const item of ranked) {
		const statement =
			item.statement.length > maxStatementLength
				? item.statement.substring(0, maxStatementLength) + "..."
				: item.statement;
		console.log(`${item.rank}. [${item.score.toFixed(4)}] ${statement}`);
	}
	console.log();
}

function saveJsonOutput(ranked: RankedStatement[], outputPath: string): void {
	const outputDir = dirname(outputPath);
	mkdirSync(outputDir, { recursive: true });

	const output = {
		model: "text-embedding-3-small",
		algorithm: "textrank",
		timestamp: new Date().toISOString(),
		results: ranked,
	};

	writeFileSync(outputPath, JSON.stringify(output, null, 2));
	console.log(`Saved results to ${outputPath}`);
}

async function main() {
	console.log("Loading statements...");
	const statements = [];
	for (const statement of iterStatements("data/lina-khan.json")) {
		statements.push(statement);
	}

	console.log(`Generating embeddings for ${statements.length} statements...`);
	const embeddings: number[][] = [];
	for (const statement of statements) {
		const response = await openai.embeddings.create({
			model: "text-embedding-3-small",
			input: statement.claim,
		});
		embeddings.push(response.data[0].embedding);
	}

	console.log("Computing similarity matrix...");
	const similarities: number[][] = [];
	for (let i = 0; i < embeddings.length; i++) {
		similarities.push([]);
		for (let j = i + 1; j < embeddings.length; j++) {
			const sim = cosineSimilarity(embeddings[i], embeddings[j]);
			similarities[i].push(sim);
		}
	}

	console.log("Running TextRank algorithm...");
	const scores = textRank(similarities);

	const ranked: RankedStatement[] = scores
		.map((score, i) => ({
			rank: 0,
			score,
			statement: statements[i].claim,
		}))
		.sort((a, b) => b.score - a.score)
		.map((item, i) => ({
			...item,
			rank: i + 1,
		}));

	formatConsoleOutput(ranked);
	saveJsonOutput(ranked, "output/ranked-statements.json");
}

await main();
