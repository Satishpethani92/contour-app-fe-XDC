import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

const IMPORT_FOLDER = './imports';
const JSON_SPACING = 2;

function unescapeQuoteCSV(val: string): string {
  return val.replace(/""/g, '\\"');
}

function loadJSONFile(filePath: string) {
  try {
    const fileData = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(fileData);
  } catch (error) {
    console.error(`Error loading JSON file: ${filePath}`);
    return {};
  }
}

type CSVFileConfig = {
  data: { [k: string]: string }[];
  targetFileName: string;
};

function loadCSVFile(filePath: string): CSVFileConfig {
  try {
    const fileData = fs.readFileSync(filePath, 'utf-8');
    let targetFileName = '';
    const data = parse(fileData, {
      columns: (cols: string[]) => {
        targetFileName = cols.slice(-1).pop()!;
        // Convert keys to array indices
        return new Array(cols.length - 1).fill('').map((_, i) => String(i));
      }
    });

    return {
      data,
      targetFileName
    };
  } catch (error) {
    console.error(`Error loading CSV file: ${filePath}`);
    return {
      data: [],
      targetFileName: ''
    };
  }
}

function processFiles(importDir: string) {
  fs.readdirSync(importDir).forEach(file => {
    if (!file.toLowerCase().endsWith('csv')) {
      return;
    }

    const filePath = path.join(importDir, file);
    const stats = fs.statSync(filePath);

    if (stats.isDirectory()) {
      console.warn(
        `WARN: Ignoring directory [${file}], cannot process directories`
      );
    } else {
      const importData = loadCSVFile(filePath);
      if (importData.data.length === 0) {
        console.error(`No data in import file: ${filePath}`);
        return;
      }

      const i18nFileData = loadJSONFile(importData.targetFileName);
      if (!i18nFileData) {
        console.error(`No data in file: ${importData.targetFileName}`);
        return;
      }

      const newI18nValues = importData.data.reduce(
        (map, prop) =>
          Object.assign(map, { [prop[0]]: unescapeQuoteCSV(prop[1]) }),
        {}
      );

      const newFileContent = Object.assign(i18nFileData, newI18nValues);

      console.log(`writing file ${importData.targetFileName}`);
      console.log(`writing data`, newFileContent);

      fs.writeFileSync(
        importData.targetFileName,
        JSON.stringify(newFileContent, null, JSON_SPACING)
      );
    }
  });
}

processFiles(IMPORT_FOLDER);
