export function incrementCursor(
	items: { start: number; end: number; text: string }[],
	cursor: { after: number; offset: number },
	delta: number
) {
	const firstIdx = items.findIndex((x) => x.start >= cursor.after);
	if (firstIdx < 0) {
		throw new Error('Cursor is beyond the last item');
	}

	for (let i = firstIdx; i < items.length; i++) {
		if (delta < items[i].text.length - cursor.offset) {
			break;
		}
		delta -= items[i].text.length - cursor.offset;
		cursor = { after: items[i].end, offset: 0 };
	}

	return { after: cursor.after, offset: cursor.offset + delta };
}

export function getTextAtCursor(
	items: { start: number; end: number; text: string }[],
	start: { after: number; offset: number },
	end?: { after: number; offset: number }
) {
	// Handle empty array
	if (items.length === 0) {
		throw new Error('Cannot get text from empty items array');
	}

	// if end is beyond the last item, ignore it
	if (end && end.after >= items[items.length - 1].end) {
		end = undefined;
	}

	const firstIdx = items.findIndex((x) => x.start >= start.after);
	let lastIdx = end ? items.findIndex((x) => x.start >= end.after) : undefined;

	// Handle case where no items match
	if (firstIdx === -1) {
		return '';
	}

	// Fix: lastIdx can be 0, which is falsy but valid. Use explicit undefined check
	const sliceEnd = lastIdx !== undefined && lastIdx !== -1 ? lastIdx + 1 : undefined;

	let text = items
		.slice(firstIdx, sliceEnd)
		.map((x) => x.text)
		.join(' ')
		.substring(start.offset);

	if (end && lastIdx !== undefined && lastIdx !== -1) {
		const lastItem = items[lastIdx];
		if (lastItem) {
			const endOffset = text.length - lastItem.text.length + end.offset;
			text = text.substring(0, endOffset);
		}
	}

	return text.trim();
}
