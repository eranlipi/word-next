import * as migration_20261228_153140_initial from './20261228_153140_initial';
import * as migration_20261229_163823_english_admin from './20261229_163823_english_admin';

export const migrations = [
  {
    up: migration_20261228_153140_initial.up,
    down: migration_20261228_153140_initial.down,
    name: '20261228_153140_initial',
  },
  {
    up: migration_20261229_163823_english_admin.up,
    down: migration_20261229_163823_english_admin.down,
    name: '20261229_163823_english_admin'
  },
];
