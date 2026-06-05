const AUDIT_TRAIL_PAGE_SIZE = 10;
const AUDIT_TRAIL_BATCH_SIZE = 100;

export async function listAuditTrail(page = 1, queryParams, searchTerm) {
  if (searchTerm) {
    const startCount = (page - 1) * AUDIT_TRAIL_PAGE_SIZE;
    const searchTeamRegExp = new RegExp(searchTerm, 'i');
    let hasFound = false;
    let allSearchResult = [];
    let batch = 1;

    while (!hasFound) {
      try {
        const response = await this.post('/auditTrail/list', {
          data: {
            ...queryParams,
            pageParam: {
              page: batch,
              size: AUDIT_TRAIL_BATCH_SIZE
            }
          }
        });

        if (response && Array.isArray(response.content)) {
          const totalCount = response.content.length;

          if (totalCount === 0) {
            hasFound = true;
          } else {
            const nextSearchResult = response.content.filter(el => {
              return (
                searchTeamRegExp.test(el.ipAddress) ||
                searchTeamRegExp.test(el.username)
              );
            });
            allSearchResult = allSearchResult.concat(nextSearchResult);
          }
        } else {
          hasFound = true;
        }

        if (allSearchResult.length > startCount + AUDIT_TRAIL_PAGE_SIZE) {
          hasFound = true;
        }

        batch++;
      } catch (e) {
        hasFound = true;
      }
    }

    const pagedSearchResult = allSearchResult.slice(
      startCount,
      startCount + 10
    );

    return {
      content: pagedSearchResult,
      totalPages: Math.ceil(allSearchResult.length / 10),
      totalElements: allSearchResult.length
    };
  } else {
    return await this.post('/auditTrail/list', {
      data: {
        ...queryParams,
        pageParam: {
          page,
          size: AUDIT_TRAIL_PAGE_SIZE
        }
      }
    });
  }
}

export function exportAuditTrail(queryParams) {
  return this.post('/auditTrail/csv', {
    data: queryParams,
    withCredentials: true,
    responseType: 'blob'
  });
}
