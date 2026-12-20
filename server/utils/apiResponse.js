import { DEFAULT_LIMIT, DEFAULT_PAGE, MAX_LIMIT } from './constants.js';

export const paginate = ({ page = DEFAULT_PAGE, limit = DEFAULT_LIMIT, total = 0 } = {}) => {
  const pageNum = Math.max(1, Number(page) || DEFAULT_PAGE);
  const limitNum = Math.min(MAX_LIMIT, Math.max(1, Number(limit) || DEFAULT_LIMIT));
  const totalPages = Math.ceil(total / limitNum);
  return {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages,
    hasNext: pageNum < totalPages,
    hasPrev: pageNum > 1,
  };
};

export const sendList = (res, data, pagination, extra = {}) =>
  res.status(200).json({ success: true, data, pagination, ...extra });

export const sendSuccess = (res, data = null, message, status = 200) =>
  res.status(status).json({ success: true, ...(message ? { message } : {}), data });