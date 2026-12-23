import { createFilterOptions, createTheme } from "@mui/material";
import { normalize } from "./components/HierarchyPicker/tree";

// biome-ignore lint/suspicious/noExplicitAny: shared by every Autocomplete, whatever its option type
const filterOptions = createFilterOptions<any>();

export const theme = createTheme({
  components: {
    MuiAutocomplete: {
      defaultProps: {
        // MUI ignores accents by default, but not "đ".
        filterOptions: (options, { inputValue, getOptionLabel }) =>
          filterOptions(options, {
            inputValue: normalize(inputValue),
            getOptionLabel: (option) => normalize(getOptionLabel(option)),
          }),
      },
    },
  },
});
