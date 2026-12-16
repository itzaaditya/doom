#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/43d188c901fb85eda93ea1b214dddc1b20433cc696528c40adb537dc205843dd/contract';
import endContract from '../../snapshots/43d188c901fb85eda93ea1b214dddc1b20433cc696528c40adb537dc205843dd/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/48ac1747d43a8da9a665c784330f8762b0bd874c4b780eb703e728d0664a7f34/contract';
import startContract from '../../snapshots/48ac1747d43a8da9a665c784330f8762b0bd874c4b780eb703e728d0664a7f34/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Upload',
        column: col('title', 'text', {
          notNull: true,
          default: lit(''),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
