type ApListState = {
  apList: {
    isLoading: boolean;
    currentPage: number;
    searchTerm: string;
    error: string;
    ApList: [];
    defaultApList: [];
    unassignedRange: [];
    pendingApListState: [];
  };
};

export const apListStateSelector = (state: ApListState) => state.apList;
