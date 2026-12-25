import { ListSubheader } from "@mui/material";
import Checkbox from "@mui/material/Checkbox";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { xor } from "es-toolkit";

interface CheckboxListProps {
  data: string[];
  subheader: string;
  onCheckedChange: (checkedValues: string[]) => void;
  checkedValues: string[];
}

export default function CheckboxList({
  data,
  subheader,
  onCheckedChange,
  checkedValues,
}: CheckboxListProps) {
  return (
    <List subheader={<ListSubheader>{subheader}</ListSubheader>}>
      {(data || []).map((value) => {
        const labelId = `checkbox-${subheader}-${value}`;
        return (
          <ListItem key={value} disablePadding>
            <ListItemButton
              onClick={() => onCheckedChange(xor(checkedValues, [value]))}
              dense
            >
              <ListItemIcon>
                <Checkbox
                  edge="start"
                  checked={checkedValues.includes(value)}
                  disableRipple
                  inputProps={{ "aria-labelledby": labelId }}
                  id={labelId}
                />
              </ListItemIcon>
              <ListItemText id={labelId} primary={`${value}`} />
            </ListItemButton>
          </ListItem>
        );
      })}
    </List>
  );
}
