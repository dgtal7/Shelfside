import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
assert.equal(new DatabaseSync(':memory:').prepare('SELECT 1 AS ok').get().ok,1)
