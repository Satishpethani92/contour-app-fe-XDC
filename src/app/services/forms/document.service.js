export class DocumentService {
  constructor(name) {
    this.name = name;
    this.fileList = [];
    this.isSkipped = false;
  }

  getName() {
    return this.name;
  }

  getFileList() {
    return this.fileList;
  }

  skip() {
    this.isSkipped = true;
  }
}
