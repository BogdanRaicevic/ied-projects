import axios from "axios";
import { zObjectId } from "ied-shared";

// The BE answers 404 for a deleted record, but 500 for an id that isn't one.
export const isNotFound = (id: string, error: Error | null) =>
  !zObjectId.safeParse(id).success ||
  (axios.isAxiosError(error) && error.response?.status === 404);
