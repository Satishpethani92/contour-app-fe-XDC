# Scripts

## i18n-import

Run using ts-node, ingesting CSV files from `~/imports` directory in the format shown by `imports/example.csv`. The column names are ignored, they will be converted to integers (0, 1) where 0 is the `key` and 1 is the translated value being inserted into the **target file**. The **target file** is specified by an additional header argument, as shown in `imports/example.csv`. Values will be read from the input file, inserted into a map that will be merged into the target file's existing values, overwriting any existing matching keys.

### Usage

Run from project root, ensure you have run `npm install` so `ts-node` is present.

```bash
$ npx ts-node --esm scripts/i18n/i18n-import.ts
```
