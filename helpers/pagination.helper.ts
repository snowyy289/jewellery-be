interface PaginationObject {
  currentPage: number;
  limitItems: number;
  skip: number;
  totalPage: number;
}

export const paginationHelper = (
  paginationObject: PaginationObject,
  query: any,
  countRecords: number
): PaginationObject => {
  if (query.page) {
    paginationObject.currentPage = parseInt(query.page);
  }

  if (query.limit) {
    paginationObject.limitItems = parseInt(query.limit);
  }

  paginationObject.skip = (paginationObject.currentPage - 1) * paginationObject.limitItems;

  paginationObject.totalPage = Math.ceil(countRecords / paginationObject.limitItems);

  return paginationObject;
};
