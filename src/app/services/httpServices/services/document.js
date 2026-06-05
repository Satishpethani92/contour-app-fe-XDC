export async function getAllDocuments() {
  const res = await this.get('/docs/all');
  return res.content;
}

export async function getTheLatestDocumentByLinearId(
  linearId,
  includeConsumed = true
) {
  let url = `/docs/linearId/${linearId}/latest`;
  return await this.get(url, {
    params: { includeConsumed: !!includeConsumed }
  });
}
