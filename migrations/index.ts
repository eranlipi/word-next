import * as migration_20261228_153140_initial from './20261228_153140_initial';

export const migrations = [
  {
    up: migration_20261228_153140_initial.up,
    down: migration_20261228_153140_initial.down,
    name: '20261228_153140_initial'
  },
];
