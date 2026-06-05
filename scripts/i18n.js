const fs = require('fs');
const path = require('path');

// Provide the root folder path where the files are located
const rootFolderPath = './src';
const enUS = 'en-US.json';
const zhHK = 'zh-HK.json';
const zhCN = 'zh-CN.json';

function loadJSONFile(filePath) {
  try {
    const fileData = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(fileData);
  } catch (error) {
    console.error(`Error loading JSON file: ${filePath}`);
    return {};
  }
}

function escapeQuoteCSV(val) {
  return val.replace(/"/g, '""');
}

function unescapeQuoteCSV(val) {
  return val.replace(/""/g, '\\"');
}

function compareI18nKeys(folderPath) {
  const enUSData = loadJSONFile(path.join(folderPath, enUS));
  const zhHKData = loadJSONFile(path.join(folderPath, zhHK));
  const zhCNData = loadJSONFile(path.join(folderPath, zhCN));

  console.log(`Folder: ${folderPath}`);

  const missingKeys = findMissingKeys(enUSData, zhHKData, zhCNData);

  if (missingKeys.cn.length > 0) {
    console.log(`Missing keys in Simplified (${zhCN})`);
    missingKeys.cn.forEach(key => {
      if (!key) return;
      console.log(`"${key}","${escapeQuoteCSV(enUSData[key])}"`);
    });
    console.log('\n');
  }

  if (missingKeys.hk.length > 0) {
    console.log(`Missing keys in Traditional (${zhHK})`);
    missingKeys.hk.forEach(key => {
      if (!key) return;
      console.log(`"${key}","${escapeQuoteCSV(enUSData[key])}"`);
    });
  }

  console.log('-------\n');
}

function findMissingKeys(source, hk, cn) {
  const missingKeys = {
    hk: [],
    cn: []
  };

  for (const key in source) {
    if (!(key in hk) || hk[key] === '' || hk[key] === source[key]) {
      missingKeys.hk.push(key);
    } else if (!(key in cn) || cn[key] === '' || cn[key] === source[key]) {
      missingKeys.cn.push(key);
    }
  }

  return missingKeys;
}

// Recursively process the files in the root folder
function processFolders(folderPath) {
  fs.readdirSync(folderPath).forEach(file => {
    const filePath = path.join(folderPath, file);
    const stats = fs.statSync(filePath);

    if (stats.isDirectory()) {
      if (filePath.includes('NodeAdmin')) {
        return;
      }
      processFolders(filePath);
    } else if (file === enUS) {
      const folderLoc = path.dirname(filePath);
      compareI18nKeys(folderLoc);
    }
  });
}

processFolders(rootFolderPath);
