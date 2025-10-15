import { describe, expect, it, test } from 'vitest';

import { incrementCursor, getTextAtCursor } from '../utils';

describe('incrementCursor', () => {
	const items = [
		{ start: 0, end: 10, text: 'hello' }, // 5 chars
		{ start: 10, end: 20, text: 'world' }, // 5 chars
		{ start: 20, end: 30, text: 'test' } // 4 chars
	];

	it('increments the cursor', () => {
		const cursor = { after: 0, offset: 0 };
		const result = incrementCursor(items, cursor, 3);
		expect(result).toEqual({ after: 0, offset: 3 });
	});

	test('delta = 0', () => {
		const cursor = { after: 10, offset: 2 };
		const result = incrementCursor(items, cursor, 0);
		expect(result).toEqual({ after: 10, offset: 2 });
	});

	test('delta = end', () => {
		const cursor = { after: 0, offset: 0 };
		const result = incrementCursor(items, cursor, 5);
		expect(result).toEqual({ after: 10, offset: 0 });
	});

	test('delta > end', () => {
		const cursor = { after: 0, offset: 0 };
		const result = incrementCursor(items, cursor, 8);
		expect(result).toEqual({ after: 10, offset: 3 });
	});

	test('delta < offset', () => {
		const cursor = { after: 0, offset: 3 };
		const result = incrementCursor(items, cursor, 1);
		expect(result).toEqual({ after: 0, offset: 4 });
	});

	test('empty items array', () => {
		const cursor = { after: 0, offset: 0 };
		expect(() => incrementCursor([], cursor, 5)).toThrowError('Cursor is beyond the last item');
	});

	test('cursor starting in middle of items', () => {
		const cursor = { after: 10, offset: 0 };
		const result = incrementCursor(items, cursor, 3);
		expect(result).toEqual({ after: 10, offset: 3 });
	});

	test('cursor with offset in middle of current item', () => {
		const cursor = { after: 10, offset: 2 };
		const result = incrementCursor(items, cursor, 3);
		expect(result).toEqual({ after: 20, offset: 0 });
	});

	test('delta spanning exactly to item boundary', () => {
		const cursor = { after: 0, offset: 2 };
		const result = incrementCursor(items, cursor, 3);
		expect(result).toEqual({ after: 10, offset: 0 });
	});

	test('delta extending beyond all items', () => {
		const cursor = { after: 0, offset: 0 };
		const result = incrementCursor(items, cursor, 20);
		expect(result).toEqual({ after: 30, offset: 6 });
	});

	test('single item array', () => {
		const singleItem = [{ start: 0, end: 10, text: 'hello' }];
		const cursor = { after: 0, offset: 0 };
		const result = incrementCursor(singleItem, cursor, 3);
		expect(result).toEqual({ after: 0, offset: 3 });
	});

	test('items with empty text', () => {
		const itemsWithEmpty = [
			{ start: 0, end: 10, text: '' },
			{ start: 10, end: 20, text: 'world' }
		];
		const cursor = { after: 0, offset: 0 };
		const result = incrementCursor(itemsWithEmpty, cursor, 3);
		expect(result).toEqual({ after: 10, offset: 3 });
	});
});

describe('getTextAtCursor', () => {
	const items = [
		{ start: 0, end: 10, text: 'hello' },
		{ start: 10, end: 20, text: 'world' },
		{ start: 20, end: 30, text: 'test' }
	];

	it('gets text from start cursor', () => {
		const start = { after: 10, offset: 2 };
		const result = getTextAtCursor(items, start);
		expect(result).toBe('rld test');
	});

	it('gets text between start and end cursor', () => {
		const start = { after: 0, offset: 2 };
		const end = { after: 10, offset: 3 };
		const result = getTextAtCursor(items, start, end);
		expect(result).toBe('llo wor');
	});

	test('start.after = item[1].start', () => {
		const start = { after: 10, offset: 0 };
		const result = getTextAtCursor(items, start);
		expect(result).toBe('world test');
	});

	test('end.after = item[1].start', () => {
		const start = { after: 0, offset: 0 };
		const end = { after: 10, offset: 0 };
		const result = getTextAtCursor(items, start, end);
		expect(result).toBe('hello');
	});

	test('end.offset = 0', () => {
		const start = { after: 0, offset: 0 };
		const end = { after: 20, offset: 0 };
		const result = getTextAtCursor(items, start, end);
		expect(result).toBe('hello world');
	});

	test('end.offset = text.length', () => {
		const start = { after: 0, offset: 0 };
		const end = { after: 20, offset: 4 };
		const result = getTextAtCursor(items, start, end);
		expect(result).toBe('hello world test');
	});

	test('start = 0', () => {
		const start = { after: 0, offset: 0 };
		const result = getTextAtCursor(items, start);
		expect(result).toBe('hello world test');
	});

	test('start.after < item[0]', () => {
		const start = { after: 0, offset: 0 };
		const result = getTextAtCursor(items.slice(1), start);
		expect(result).toBe('world test');
	});

	test('end.after > item[last]', () => {
		const start = { after: 0, offset: 0 };
		const end = { after: 100, offset: 0 };
		const result = getTextAtCursor(items, start, end);
		expect(result).toBe('hello world test');
	});

	test('end.offset > item[last]', () => {
		const start = { after: 0, offset: 0 };
		const end = { after: 20, offset: 10 };
		const result = getTextAtCursor(items, start, end);
		expect(result).toBe('hello world test');
	});

	test('empty items array', () => {
		const start = { after: 0, offset: 0 };
		expect(() => getTextAtCursor([], start)).toThrow();
	});

	test('single item array', () => {
		const singleItem = [{ start: 0, end: 10, text: 'hello' }];
		const start = { after: 0, offset: 0 };
		const result = getTextAtCursor(singleItem, start);
		expect(result).toBe('hello');
	});

	test('start and end in same item', () => {
		const start = { after: 0, offset: 1 };
		const end = { after: 0, offset: 4 };
		const result = getTextAtCursor(items, start, end);
		expect(result).toBe('ell');
	});

	test('start.offset > text length', () => {
		const start = { after: 0, offset: 15 };
		const result = getTextAtCursor(items, start);
		expect(result).toBe('t');
	});

	test('firstIdx = -1 (all items before cursor)', () => {
		const start = { after: 50, offset: 0 };
		const result = getTextAtCursor(items, start);
		expect(result).toBe('');
	});

	test('lastIdx = 0 (end at first item)', () => {
		const start = { after: 0, offset: 0 };
		const end = { after: 0, offset: 3 };
		const result = getTextAtCursor(items, start, end);
		expect(result).toBe('hel');
	});

	test('items with empty text', () => {
		const itemsWithEmpty = [
			{ start: 0, end: 10, text: '' },
			{ start: 10, end: 20, text: 'world' },
			{ start: 20, end: 30, text: '' }
		];
		const start = { after: 0, offset: 0 };
		const result = getTextAtCursor(itemsWithEmpty, start);
		expect(result).toBe('world');
	});

	test('start.after matches item.start exactly', () => {
		const start = { after: 0, offset: 0 };
		const result = getTextAtCursor(items, start);
		expect(result).toBe('hello world test');
	});

	test('end.after matches item.end exactly', () => {
		const start = { after: 0, offset: 0 };
		const end = { after: 10, offset: 5 };
		const result = getTextAtCursor(items, start, end);
		expect(result).toBe('hello world');
	});
});
