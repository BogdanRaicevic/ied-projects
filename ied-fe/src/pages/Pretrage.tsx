import { Box, Tab, Tabs } from "@mui/material";
import Divider from "@mui/material/Divider";
import { useState } from "react";
import { FirmasTable, ZaposleniPretrageTable } from "../components/FirmasTable";
import PageTitle from "../components/PageTitle";
import PredefinedPretrage from "../components/PredefinedPretrage/PredefinedPretrage";
import PretragaParameters from "../components/PretragaParameters/PretragaParameters";

export default function Pretrage() {
  const [tab, setTab] = useState("firme");

  return (
    <>
      <PageTitle title={"Pretrage"} />

      <PredefinedPretrage />

      <Divider />

      <PretragaParameters />

      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}>
        <Tabs value={tab} onChange={(_e, value: string) => setTab(value)}>
          <Tab label="Firme" value="firme" />
          <Tab label="Zaposleni" value="zaposleni" />
        </Tabs>
      </Box>

      {tab === "firme" ? <FirmasTable /> : <ZaposleniPretrageTable />}
    </>
  );
}
