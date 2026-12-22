
/*eslint @stylistic/key-spacing: 0, @stylistic/comma-spacing: 0 */

import RBush from '../index.js';
import test from 'node:test';
import assert from 'node:assert/strict';

function sortedEqual(a, b, compare = defaultCompare) {
    assert.deepEqual(a.slice().sort(compare), b.slice().sort(compare));
}

function defaultCompare(a, b) {
    return (a.minX - b.minX) || (a.minY - b.minY) || (a.maxX - b.maxX) || (a.maxY - b.maxY);
}

function someData(n) {
    const data = [];
    for (let i = 0; i < n; i++) {
        data.push({minX: i, minY: i, maxX: i, maxY: i});
    }
    return data;
}

function arrToBBox([minX, minY, maxX, maxY]) {
    return {minX, minY, maxX, maxY};
}

const data = [[0,0,0,0],[10,10,10,10],[20,20,20,20],[25,0,25,0],[35,10,35,10],[45,20,45,20],[0,25,0,25],[10,35,10,35],
    [20,45,20,45],[25,25,25,25],[35,35,35,35],[45,45,45,45],[50,0,50,0],[60,10,60,10],[70,20,70,20],[75,0,75,0],
    [85,10,85,10],[95,20,95,20],[50,25,50,25],[60,35,60,35],[70,45,70,45],[75,25,75,25],[85,35,85,35],[95,45,95,45],
    [0,50,0,50],[10,60,10,60],[20,70,20,70],[25,50,25,50],[35,60,35,60],[45,70,45,70],[0,75,0,75],[10,85,10,85],
    [20,95,20,95],[25,75,25,75],[35,85,35,85],[45,95,45,95],[50,50,50,50],[60,60,60,60],[70,70,70,70],[75,50,75,50],
    [85,60,85,60],[95,70,95,70],[50,75,50,75],[60,85,60,85],[70,95,70,95],[75,75,75,75],[85,85,85,85],[95,95,95,95]]
    .map(arrToBBox);

const emptyData = [[-Infinity, -Infinity, Infinity, Infinity],[-Infinity, -Infinity, Infinity, Infinity],
    [-Infinity, -Infinity, Infinity, Infinity],[-Infinity, -Infinity, Infinity, Infinity],
    [-Infinity, -Infinity, Infinity, Infinity],[-Infinity, -Infinity, Infinity, Infinity]].map(arrToBBox);

test('allows custom formats by overriding some methods', () => {
    class MyRBush extends RBush {
        toBBox(a) {
            return {
                minX: a.minLng,
                minY: a.minLat,
                maxX: a.maxLng,
                maxY: a.maxLat
            };
        }
        compareMinX(a, b) {
            return a.minLng - b.minLng;
        }
        compareMinY(a, b) {
            return a.minLat - b.minLat;
        }
    }
    const tree = new MyRBush(4);
    assert.deepEqual(tree.toBBox({minLng: 1, minLat: 2, maxLng: 3, maxLat: 4}),
        {minX: 1, minY: 2, maxX: 3, maxY: 4});
});

test('constructor uses 9 max entries by default', () => {
    const tree = new RBush().load(someData(9));
    assert.equal(tree.toJSON().height, 1);

    const tree2 = new RBush().load(someData(10));
    assert.equal(tree2.toJSON().height, 2);
});

test('#toBBox, #compareMinX, #compareMinY can be overriden to allow custom data structures', () => {

    const tree = new RBush(4);
    tree.toBBox = item => ({
        minX: item.minLng,
        minY: item.minLat,
        maxX: item.maxLng,
        maxY: item.maxLat
    });
    tree.compareMinX = (a, b) => a.minLng - b.minLng;
    tree.compareMinY = (a, b) => a.minLat - b.minLat;

    const data = [
        {minLng: -115, minLat:  45, maxLng: -105, maxLat:  55},
        {minLng:  105, minLat:  45, maxLng:  115, maxLat:  55},
        {minLng:  105, minLat: -55, maxLng:  115, maxLat: -45},
        {minLng: -115, minLat: -55, maxLng: -105, maxLat: -45}
    ];

    tree.load(data);

    function byLngLat(a, b) {
        return a.minLng - b.minLng || a.minLat - b.minLat;
    }

    sortedEqual(tree.search({minX: -180, minY: -90, maxX: 180, maxY: 90}), [
        {minLng: -115, minLat:  45, maxLng: -105, maxLat:  55},
        {minLng:  105, minLat:  45, maxLng:  115, maxLat:  55},
        {minLng:  105, minLat: -55, maxLng:  115, maxLat: -45},
        {minLng: -115, minLat: -55, maxLng: -105, maxLat: -45}
    ], byLngLat);

    sortedEqual(tree.search({minX: -180, minY: -90, maxX: 0, maxY: 90}), [
        {minLng: -115, minLat:  45, maxLng: -105, maxLat:  55},
        {minLng: -115, minLat: -55, maxLng: -105, maxLat: -45}
    ], byLngLat);

    sortedEqual(tree.search({minX: 0, minY: -90, maxX: 180, maxY: 90}), [
        {minLng: 105, minLat:  45, maxLng: 115, maxLat:  55},
        {minLng: 105, minLat: -55, maxLng: 115, maxLat: -45}
    ], byLngLat);

    sortedEqual(tree.search({minX: -180, minY: 0, maxX: 180, maxY: 90}), [
        {minLng: -115, minLat: 45, maxLng: -105, maxLat: 55},
        {minLng:  105, minLat: 45, maxLng:  115, maxLat: 55}
    ], byLngLat);

    sortedEqual(tree.search({minX: -180, minY: -90, maxX: 180, maxY: 0}), [
        {minLng:  105, minLat: -55, maxLng:  115, maxLat: -45},
        {minLng: -115, minLat: -55, maxLng: -105, maxLat: -45}
    ], byLngLat);

});

test('#load bulk-loads the given data given max node entries and forms a proper search tree', () => {

    const tree = new RBush(4).load(data);
    sortedEqual(tree.all(), data);

});

test('#load uses standard insertion when given a low number of items', () => {

    const tree = new RBush(8)
        .load(data)
        .load(data.slice(0, 3));

    const tree2 = new RBush(8)
        .load(data)
        .insert(data[0])
        .insert(data[1])
        .insert(data[2]);

    assert.deepEqual(tree.toJSON(), tree2.toJSON());
});

test('#load does nothing if loading empty data', () => {
    const tree = new RBush().load([]);

    assert.deepEqual(tree.toJSON(), new RBush().toJSON());
});

test('#load handles the insertion of maxEntries + 2 empty bboxes', () => {
    const tree = new RBush(4)
        .load(emptyData);

    assert.equal(tree.toJSON().height, 2);
    sortedEqual(tree.all(), emptyData);

});

test('#insert handles the insertion of maxEntries + 2 empty bboxes', () => {
    const tree = new RBush(4);

    emptyData.forEach((datum) => {
        tree.insert(datum);
    });

    assert.equal(tree.toJSON().height, 2);
    sortedEqual(tree.all(), emptyData);
    assert.equal(tree.data.children[0].children.length, 4);
    assert.equal(tree.data.children[1].children.length, 2);

});

test('#load properly splits tree root when merging trees of the same height', () => {
    const tree = new RBush(4)
        .load(data)
        .load(data);

    assert.equal(tree.toJSON().height, 4);
    sortedEqual(tree.all(), data.concat(data));

});

test('#load properly merges data of smaller or bigger tree heights', () => {
    const smaller = someData(10);

    const tree1 = new RBush(4)
        .load(data)
        .load(smaller);

    const tree2 = new RBush(4)
        .load(smaller)
        .load(data);

    assert.equal(tree1.toJSON().height, tree2.toJSON().height);

    sortedEqual(tree1.all(), data.concat(smaller));
    sortedEqual(tree2.all(), data.concat(smaller));

});

test('#search finds matching points in the tree given a bbox', () => {

    const tree = new RBush(4).load(data);
    const result = tree.search({minX: 40, minY: 20, maxX: 80, maxY: 70});

    sortedEqual(result, [
        [70,20,70,20],[75,25,75,25],[45,45,45,45],[50,50,50,50],[60,60,60,60],[70,70,70,70],
        [45,20,45,20],[45,70,45,70],[75,50,75,50],[50,25,50,25],[60,35,60,35],[70,45,70,45]
    ].map(arrToBBox));

});

test('#collides returns true when search finds matching points', () => {

    const tree = new RBush(4).load(data);
    const result = tree.collides({minX: 40, minY: 20, maxX: 80, maxY: 70});

    assert.deepEqual(result, true);

});

test('#search returns an empty array if nothing found', () => {
    const result = new RBush(4).load(data).search(arrToBBox([200, 200, 210, 210]));

    assert.deepEqual(result, []);
});

test('#collides returns false if nothing found', () => {
    const result = new RBush(4).load(data).collides(arrToBBox([200, 200, 210, 210]));

    assert.deepEqual(result, false);
});

test('#all returns all points in the tree', () => {

    const tree = new RBush(4).load(data);
    const result = tree.all();

    sortedEqual(result, data);
    sortedEqual(tree.search({minX: 0, minY: 0, maxX: 100, maxY: 100}), data);

});

test('#toJSON & #fromJSON exports and imports search tree in JSON format', () => {

    const tree = new RBush(4).load(data);
    const tree2 = new RBush(4).fromJSON(tree.data);

    sortedEqual(tree.all(), tree2.all());
});

test('#insert adds an item to an existing tree correctly', () => {
    const items = [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [2, 2, 2, 2],
        [3, 3, 3, 3],
        [1, 1, 2, 2]
    ].map(arrToBBox);

    const tree = new RBush(4).load(items.slice(0, 3));

    tree.insert(items[3]);
    assert.equal(tree.toJSON().height, 1);
    sortedEqual(tree.all(), items.slice(0, 4));

    tree.insert(items[4]);
    assert.equal(tree.toJSON().height, 2);
    sortedEqual(tree.all(), items);

});

test('#insert does nothing if given undefined', () => {
    assert.deepEqual(
        new RBush().load(data),
        new RBush().load(data).insert());
});

test('#insert forms a valid tree if items are inserted one by one', () => {
    const tree = new RBush(4);

    for (let i = 0; i < data.length; i++) {
        tree.insert(data[i]);
    }

    const tree2 = new RBush(4).load(data);

    assert.ok(tree.toJSON().height - tree2.toJSON().height <= 1);

    sortedEqual(tree.all(), tree2.all());
});

test('#remove removes items correctly', () => {
    const tree = new RBush(4).load(data);

    const len = data.length;

    tree.remove(data[0]);
    tree.remove(data[1]);
    tree.remove(data[2]);

    tree.remove(data[len - 1]);
    tree.remove(data[len - 2]);
    tree.remove(data[len - 3]);

    sortedEqual(data.slice(3, len - 3), tree.all());
});
test('#remove does nothing if nothing found', () => {
    assert.deepEqual(
        new RBush().load(data),
        new RBush().load(data).remove(arrToBBox([13, 13, 13, 13])));
});
test('#remove does nothing if given undefined', () => {
    assert.deepEqual(
        new RBush().load(data),
        new RBush().load(data).remove());
});
test('#remove brings the tree to a clear state when removing everything one by one', () => {
    const tree = new RBush(4).load(data);

    for (let i = 0; i < data.length; i++) {
        tree.remove(data[i]);
    }

    assert.deepEqual(tree.toJSON(), new RBush(4).toJSON());
});
test('#remove accepts an equals function', () => {
    const tree = new RBush(4).load(data);

    const item = {minX: 20, minY: 70, maxX: 20, maxY: 70, foo: 'bar'};

    tree.insert(item);
    tree.remove(JSON.parse(JSON.stringify(item)), (a, b) => a.foo === b.foo);

    sortedEqual(tree.all(), data);
});

test('#clear should clear all the data in the tree', () => {
    assert.deepEqual(
        new RBush(4).load(data).clear().toJSON(),
        new RBush(4).toJSON());
});

test('should have chainable API', () => {
    assert.doesNotThrow(() => {
        new RBush()
            .load(data)
            .insert(data[0])
            .remove(data[0]);
    });
});

test('#collides returns false when bbox intersects the tree root but no stored item', () => {
    const tree = new RBush(4).load(data);

    // the root bbox is [0, 0, 95, 95], so this bbox passes the root check,
    // but no item lies in the gap it probes, so the search exhausts with no collision
    assert.deepEqual(tree.collides({minX: 40, minY: 0, maxX: 45, maxY: 5}), false);
});

test('#load merges a smaller tree into a bigger one by node bboxes even with a custom toBBox', () => {
    const tree = new RBush(4);
    tree.toBBox = item => ({minX: item.x, minY: item.y, maxX: item.x, maxY: item.y});
    tree.compareMinX = (a, b) => a.x - b.x;
    tree.compareMinY = (a, b) => a.y - b.y;

    const big = [];
    for (let i = 0; i < 10; i++) big.push({x: i * 10, y: 0});
    const small = [{x: 5, y: 5}, {x: 15, y: 5}, {x: 25, y: 5}, {x: 35, y: 5}];

    tree.load(big); // height-2 tree
    tree.load(small); // height-0 tree: merged through the _insert(node, ..., true) path

    const cmp = (a, b) => a.x - b.x || a.y - b.y;
    const all = big.concat(small);

    sortedEqual(tree.all(), all, cmp);

    const q = {minX: -100, minY: -100, maxX: 1000, maxY: 1000};
    sortedEqual(tree.search(q), all, cmp);
    assert.equal(tree.collides(q), true);
});

test('#load assigns decreasing heights to internal nodes', () => {
    const tree = new RBush().load(someData(100));
    const root = tree.toJSON();

    assert.equal(root.height, 3);
    assert.equal(root.leaf, false);
    assert.ok(root.children.length > 1);

    for (const child of root.children) {
        assert.equal(child.leaf, false);
        assert.equal(child.height, root.height - 1);
    }
});

test('#remove backtracks into sibling subtrees when the first subtree only overlaps the item', () => {
    const tree = new RBush(4);
    const items = [];
    for (let i = 0; i < 10; i++) {
        items.push({minX: 0, minY: 0, maxX: 60, maxY: 50});
    }
    for (let i = 0; i < 10; i++) {
        items.push({minX: 50, minY: 20, maxX: 60, maxY: 30});
    }
    tree.load(items);

    // the item lives in the second subtree, but the first subtree's bbox also
    // contains it, so remove() must exhaust the first subtree, go up, and
    // continue with the sibling subtree to find it
    tree.remove(items[15]);

    assert.equal(tree.all().length, 19);
    assert.ok(!tree.all().includes(items[15]));
});

test('split of an overflowing root leaf prefers the minimum combined-area distribution on equal overlap', () => {
    const tree = new RBush(4);

    // five disjoint rectangles already sorted by minX; the 5th insert overflows
    // the root leaf, and _chooseSplitIndex considers splits at index 2 and 3.
    // Both distributions have zero overlap, so the tie is broken by the smaller
    // combined area: index 3 (areas 5 + 3) beats index 2 (areas 3 + 19).
    const items = [[0, 0, 1, 1], [2, 0, 3, 1], [4, 0, 5, 1], [20, 0, 21, 1], [22, 0, 23, 1]].map(arrToBBox);
    items.forEach(item => tree.insert(item));

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 2);

    // the minimum-area split puts the first three items in the first subtree
    assert.equal(root.children[0].children.length, 3);
    assert.equal(root.children[0].maxX, 5);
    assert.equal(root.children[1].children.length, 2);
    assert.equal(root.children[1].minX, 20);

    sortedEqual(tree.all(), items);
});

test('split axis choice compares total x and y margins of the distribution', () => {
    const tree = new RBush();

    // the 10th insert overflows the root leaf; for this point set the x-sorted
    // and y-sorted distributions have different left/right bbox margins, so
    // summing vs subtracting the initial left/right margins in _allDistMargin
    // flips which axis the children end up sorted by, changing the tree shape
    const items = [[48, 14, 48, 14], [47, 47, 47, 47], [28, 38, 28, 38], [13, 97, 13, 97],
        [19, 97, 19, 97], [9, 14, 9, 14], [8, 84, 8, 84], [56, 33, 56, 33],
        [92, 34, 92, 34], [27, 91, 27, 91]].map(arrToBBox);
    items.forEach(item => tree.insert(item));

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 2);
    assert.deepEqual(
        root.children.map(c => [c.minX, c.minY, c.maxX, c.maxY]),
        [[9, 14, 92, 47], [8, 84, 27, 97]]);
});

test('split of an overflowing root leaf tie-breaks equal overlaps by product area, not by aspect ratio', () => {
    const tree = new RBush(4);

    // five items sorted by minX overflow the root leaf on the 5th insert.
    // Both candidate splits (index 2 and 3) have zero overlap, so
    // _chooseSplitIndex tie-breaks on the combined bbox area. With the
    // product area index 2 wins (100 + 5 = 105 beats 210 + 3 = 213);
    // with a quotient area index 3 would win (10 + 5 = 15 vs 2.1 + 3 = 5.1),
    // so the mutant moves the wide/tall pair into the other subtree.
    const items = [[0, 0, 10, 1], [1, 0, 2, 10], [20, 0, 21, 1], [22, 0, 23, 1], [24, 0, 25, 1]].map(arrToBBox);
    items.forEach(item => tree.insert(item));

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 2);
    assert.equal(root.children[0].children.length, 2);
    assert.deepEqual(
        [root.children[0].minX, root.children[0].minY, root.children[0].maxX, root.children[0].maxY],
        [0, 0, 10, 10]);
    assert.equal(root.children[1].children.length, 3);
    assert.equal(root.children[1].minX, 20);

    sortedEqual(tree.all(), items);
});

test('split of an overflowing root leaf measures split-area widths as maxX - minX', () => {
    const tree = new RBush(4);

    // Five disjoint unit-height rects sorted by minX overflow the root leaf on
    // the 5th insert. Both candidate splits (index 2 and 3) have zero overlap,
    // so the tie is broken by the combined area. True areas favour index 3
    // (5 + 3 = 8 beats 3 + 19 = 22); computing the width as maxX + minX would
    // instead favour index 2 (3 + 27 = 30 beats 5 + 43 = 48), moving the wide
    // item into the other subtree.
    const items = [[0, 0, 1, 1], [2, 0, 3, 1], [4, 0, 5, 1], [20, 0, 21, 1], [22, 0, 23, 1]].map(arrToBBox);
    items.forEach(item => tree.insert(item));

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 2);

    // the minimum-area split keeps the first three items in the first subtree
    assert.equal(root.children[0].children.length, 3);
    assert.equal(root.children[0].maxX, 5);
    assert.equal(root.children[1].children.length, 2);
    assert.equal(root.children[1].minX, 20);

    sortedEqual(tree.all(), items);
});

test('split axis choice sums bbox width and height into the margin, not their difference', () => {
    const tree = new RBush(4);

    // Five points overflow the root leaf on the 5th insert. The x- and
    // y-sorted distributions get different total margins from _allDistMargin,
    // so summing width + height per bbox picks the other axis than subtracting
    // them does, changing which children end up in the first subtree.
    const items = [[11, 24, 11, 24], [2, 15, 2, 15], [7, 1, 7, 1],
        [17, 23, 17, 23], [31, 11, 31, 11]].map(arrToBBox);
    items.forEach(item => tree.insert(item));

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 2);
    assert.deepEqual(
        root.children.map(c => [c.minX, c.minY, c.maxX, c.maxY]),
        [[7, 1, 31, 11], [2, 15, 17, 24]]);

    sortedEqual(tree.all(), items);
});
test('split axis margin uses bbox width (maxX - minX), not the sum of its corners', () => {
    const tree = new RBush(4);

    // The 5th insert overflows the root leaf and splits it. bboxMargin drives
    // the axis choice in _chooseSplitAxis: using the sum of the corners
    // (maxX + minX) instead of the width (maxX - minX) flips the x/y margin
    // comparison, so the split groups different points into the first subtree.
    const items = [[27, 9, 27, 9], [6, 2, 6, 2], [7, 15, 7, 15],
        [2, 29, 2, 29], [18, 20, 18, 20]].map(arrToBBox);
    items.forEach(item => tree.insert(item));

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 2);
    assert.equal(root.children[0].children.length, 3);
    assert.deepEqual(
        root.children.map(c => [c.minX, c.minY, c.maxX, c.maxY]),
        [[2, 2, 7, 29], [18, 9, 27, 20]]);
    sortedEqual(tree.all(), items);
});

test('insert picks the subtree needing the least area enlargement, a product of union extents', () => {
    const tree = new RBush();

    // load() bulk-builds a height-2 root over two leaves of five points each:
    // the low-diagonal group and the high-diagonal group. Removing four of the
    // high points leaves that leaf as a single zero-extent point. Inserting a
    // copy of that point makes _chooseSubtree compare the leaves: the point
    // leaf needs zero enlargement (0 * 0 = 0) while the 4x4 leaf needs
    // 10 * 10 - 16 = 84, so the point leaf wins. Dividing the union extents
    // instead yields 0 / 0 = NaN for the point leaf, which fails the
    // enlargement comparison and sends the item into the other subtree.
    const items = [[0, 0, 0, 0], [1, 1, 1, 1], [2, 2, 2, 2], [3, 3, 3, 3], [4, 4, 4, 4],
        [10, 10, 10, 10], [11, 11, 11, 11], [12, 12, 12, 12], [13, 13, 13, 13], [14, 14, 14, 14]].map(arrToBBox);
    tree.load(items);

    items.slice(6).forEach(item => tree.remove(item));
    tree.insert({minX: 10, minY: 10, maxX: 10, maxY: 10});

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 2);

    // the single-point leaf absorbs the duplicate and keeps its degenerate bbox
    const pointLeaf = root.children.find(c => c.minX === 10 && c.minY === 10 && c.maxX === 10 && c.maxY === 10);
    assert.ok(pointLeaf);
    assert.equal(pointLeaf.children.length, 2);
    assert.equal(pointLeaf.maxX, 10);

    // the other leaf is untouched
    const other = root.children.find(c => c !== pointLeaf);
    assert.equal(other.children.length, 5);
    assert.equal(other.maxX, 4);
});

test('inserted point joins the subtree whose bbox grows by the true union area', () => {
    const tree = new RBush(4);
    const items = [[2, 21, 2, 21], [39, 26, 39, 26], [23, 33, 23, 33],
        [11, 25, 11, 25], [7, 1, 7, 1], [36, 25, 36, 25]].map(arrToBBox);
    items.forEach(item => tree.insert(item));

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 2);

    // the last point (36, 25) must join the high-y leaf, keeping the low
    // leaf's bbox tight around (2, 21) and (7, 1); if the union extent in Y
    // were summed with the lower corner instead of subtracted, the point
    // would look cheaper for the other leaf and land there instead
    assert.deepEqual(
        root.children.map(c => [c.minX, c.minY, c.maxX, c.maxY]),
        [[2, 1, 7, 21], [11, 25, 39, 33]]);
    sortedEqual(tree.all(), items);
});

test('split of an overflowing root leaf keeps the earliest index when overlap and area tie', () => {
    const tree = new RBush(4);

    // Five zero-area points on the x-axis overflow the root leaf on the 5th
    // insert. Every candidate split then has zero overlap and zero combined
    // area, so the overlap tie-break in _chooseSplitIndex must keep the first
    // minimum via a strict <; with <= the equal-area split at index 3 would
    // replace it and move one point between the subtrees.
    const items = [[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 2, 0], [3, 0, 3, 0], [4, 0, 4, 0]].map(arrToBBox);
    items.forEach(item => tree.insert(item));

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.leaf, false);
    assert.equal(root.children.length, 2);

    // the earliest tied index (m = 2) is kept: the first subtree holds two points
    assert.equal(root.children[0].children.length, 2);
    assert.deepEqual(
        [root.children[0].minX, root.children[0].minY, root.children[0].maxX, root.children[0].maxY],
        [0, 0, 1, 0]);
    assert.equal(root.children[1].children.length, 3);
    assert.deepEqual(
        [root.children[1].minX, root.children[1].minY, root.children[1].maxX, root.children[1].maxY],
        [2, 0, 4, 0]);

    sortedEqual(tree.all(), items);
});
test('split chooses the zero-overlap distribution by overlap product, not by a NaN quotient', () => {
    const tree = new RBush(4);
    // Five items whose minX and minY both increase with insertion order, so the
    // leaf sorts the same on either split axis. On overflow (M = 5, m = 2) the
    // candidates i = 2 and i = 3 both separate the two groups fully in x and y:
    // the true overlap is 0 * 0 = 0 for both. Multiplying keeps i = 2 (overlap
    // 0 with the smaller combined area, 184 < 962); dividing yields 0 / 0 =
    // NaN, which never compares smaller, so the fallback index M - m = 3 wins
    // and the items land in different nodes.
    const items = [[0, 0, 1, 1], [0, 10, 1, 11], [2, 20, 3, 21], [30, 30, 31, 31], [40, 40, 41, 41]].map(arrToBBox);
    items.forEach(item => tree.insert(item));
    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 2);
    // the product version splits after the first three items
    assert.deepEqual(
        root.children.map(c => [c.minX, c.minY, c.maxX, c.maxY]),
        [[0, 0, 3, 21], [30, 30, 41, 41]]);
    assert.equal(root.children[0].children.length, 3);
    assert.equal(root.children[1].children.length, 2);
    sortedEqual(tree.all(), items);
});

test('split overlap subtracts the lower Y corner instead of summing it', () => {
    const tree = new RBush(4);
    const items = [[48, 12, 49, 13], [135, 15, 136, 16], [222, 18, 223, 19], [18, 42, 19, 43],
        [105, 45, 106, 46], [192, 48, 193, 49], [279, 1, 280, 2], [75, 25, 76, 26],
        [162, 28, 163, 29], [249, 31, 250, 32], [45, 5, 46, 6]].map(arrToBBox);
    items.forEach(item => tree.insert(item));
    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 4);
    // With the true overlap (maxY - minY) the first group keeps three items
    // and spans Y 5..26; summing the Y corners instead inflates each
    // candidate's overlap by twice its lower corner, a different split index
    // wins and the item at (75, 25) moves into the last leaf group
    assert.deepEqual(
        root.children.map(c => [c.minX, c.minY, c.maxX, c.maxY]),
        [[45, 5, 76, 26], [135, 15, 193, 49], [222, 1, 280, 32], [18, 42, 106, 46]]);
    assert.equal(root.children[0].children.length, 3);
    sortedEqual(tree.all(), items);
});

test('load() ignores nullish data without throwing or changing the tree', () => {
    const tree = new RBush(4).load(someData(4));
    const before = tree.toJSON();
    assert.equal(tree.load(null), tree);
    assert.equal(tree.load(undefined), tree);
    assert.deepEqual(tree.toJSON(), before);
});

test('load() with exactly _minEntries items bulk-loads even into a non-empty tree', () => {
    // Default tree: _minEntries = 4. Loading exactly 4 items into a tree that
    // already holds one item must take the bulk-load path: the built leaf has
    // the same height as the existing leaf, so the roots are split into a
    // 2-child root of height 2. An insert-one-by-one path would instead keep
    // everything inside the single existing leaf (height 1, 5 children).
    const tree = new RBush();
    tree.insert({minX: 100, minY: 100, maxX: 100, maxY: 100});
    tree.load(someData(4));

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.leaf, false);
    assert.equal(root.children.length, 2);
    assert.deepEqual(
        root.children.map(c => [c.minX, c.minY, c.maxX, c.maxY]),
        [[100, 100, 100, 100], [0, 0, 3, 3]]);

    sortedEqual(tree.all(), [
        {minX: 100, minY: 100, maxX: 100, maxY: 100},
        {minX: 0, minY: 0, maxX: 0, maxY: 0},
        {minX: 1, minY: 1, maxX: 1, maxY: 1},
        {minX: 2, minY: 2, maxX: 2, maxY: 2},
        {minX: 3, minY: 3, maxX: 3, maxY: 3}]);
});

test('load() inserts each of the sub-_minEntries items exactly once', () => {
    // Default tree: _minEntries = 4, so 3 items take the insert-one-by-one
    // path in load(). An off-by-one loop bound there would additionally call
    // insert() once more, with data[data.length] (undefined).
    let insertCalls = 0;
    class CountingRBush extends RBush {
        insert(item) {
            insertCalls++;
            return super.insert(item);
        }
    }
    const tree = new CountingRBush().load(someData(3));
    assert.equal(insertCalls, 3);
    assert.equal(tree.toJSON().height, 1);
    sortedEqual(tree.all(), someData(3));
});

test('load() bulk-build keeps the final tile that starts exactly at the last index', () => {
    // With maxEntries 7 and 43 items, _build uses height 2 and N1 = 21, so the
    // tiles are [0..20], [21..41] and a one-item tile [42..42] that starts at
    // `right` itself. A loop bound of `i < right` instead of `i <= right` would
    // skip that last tile and silently drop the final item from the tree.
    const tree = new RBush(7).load(someData(43));
    assert.equal(tree.all().length, 43);
    sortedEqual(tree.all(), someData(43));
    assert.deepEqual(tree.search({minX: 42, minY: 42, maxX: 42, maxY: 42}),
        [{minX: 42, minY: 42, maxX: 42, maxY: 42}]);
    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 7);
    assert.equal(root.maxX, 42);
    const lastLeaf = root.children[root.children.length - 1];
    assert.equal(lastLeaf.children.length, 1);
    assert.deepEqual(lastLeaf.children[0], {minX: 42, minY: 42, maxX: 42, maxY: 42});
});

test('insert breaks an equal-enlargement tie toward the first equally-sized subtree', () => {
    const tree = new RBush();

    // load() bulk-builds a height-2 root over two leaves of five points each.
    // Removing four points from each leaf reduces both to single zero-area
    // points at (0, 0) and (10, 10). Inserting (5, 5) then enlarges both leaf
    // bboxes by exactly 25, so _chooseSubtree hits its tie branch; with equal
    // areas the tie must keep the first child. A `<=` comparison instead
    // retargets every tie to the last child and grows the (10, 10) leaf.
    const items = [[0, 0, 0, 0], [1, 1, 1, 1], [2, 2, 2, 2], [3, 3, 3, 3], [4, 4, 4, 4],
        [10, 10, 10, 10], [11, 11, 11, 11], [12, 12, 12, 12], [13, 13, 13, 13], [14, 14, 14, 14]].map(arrToBBox);
    tree.load(items);
    items.slice(1, 5).forEach(item => tree.remove(item));
    items.slice(6).forEach(item => tree.remove(item));
    tree.insert({minX: 5, minY: 5, maxX: 5, maxY: 5});

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.children.length, 2);

    // the first leaf wins the tie: it absorbs (5, 5) and grows to [0, 0, 5, 5]
    const grown = root.children.find(c => c.maxX === 5 && c.maxY === 5);
    assert.ok(grown);
    assert.deepEqual([grown.minX, grown.minY], [0, 0]);
    assert.equal(grown.children.length, 2);

    // the second leaf is untouched and stays a bare point
    const untouched = root.children.find(c => c !== grown);
    assert.deepEqual([untouched.minX, untouched.minY, untouched.maxX, untouched.maxY],
        [10, 10, 10, 10]);
    assert.equal(untouched.children.length, 1);

    sortedEqual(tree.all(), [{minX: 0, minY: 0, maxX: 0, maxY: 0},
        {minX: 5, minY: 5, maxX: 5, maxY: 5}, {minX: 10, minY: 10, maxX: 10, maxY: 10}]);
});

test('insert grows the root bounding box to cover an item beyond the tree extent', () => {
    const tree = new RBush(4);

    // load() bulk-builds a height-2 tree whose root is an internal node.
    // Inserting a point far outside the loaded extent must enlarge the root's
    // bounding box too, since _adjustParentBBoxes walks the insertion path all
    // the way down to the root (path[0]). Changing its loop bound from
    // `i >= 0` to `i > 0` skips path[0], leaving the root bbox stale at
    // [0, 0, 7, 7] instead of covering (100, 100).
    tree.load(someData(8));
    const far = {minX: 100, minY: 100, maxX: 100, maxY: 100};
    tree.insert(far);

    const root = tree.toJSON();
    assert.equal(root.height, 2);
    assert.equal(root.leaf, false);
    assert.ok(root.minX <= far.minX);
    assert.ok(root.minY <= far.minY);
    assert.ok(root.maxX >= far.maxX);
    assert.ok(root.maxY >= far.maxY);
});
