const SIZES = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

const FileUtils = {
  getFileSize: bytes => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024,
      dm = 2,
      i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + SIZES[i];
  },
  downloadFile: ({ data, type = data.type, filename, download = true }) => {
    let blob = new Blob([data], { type });

    if (window.navigator && window.navigator.msSaveOrOpenBlob) {
      window.navigator.msSaveOrOpenBlob(blob, filename);
      return void 0;
    }

    const url = window.URL.createObjectURL(blob);
    if (download) {
      let anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.download = filename;
      anchor.click();
    } else {
      window.open(url, '_blank');
    }
  },
  readFileAsText: file => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.onerror = e => reject(reader.error);
      reader.readAsText(file);
    });
  }
};

export default FileUtils;
