import { Box, Tab, Tabs } from "@mui/material";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import DelatnostTable from "../components/Lookups/DelatnostTable";
import MestoTable from "../components/Lookups/MestoTable";
import RadnoMestoTable from "../components/Lookups/RadnoMestoTable";
import TipFirmeTable from "../components/Lookups/TipFirmeTable";
import TipSeminaraTable from "../components/Lookups/TipSeminaraTable";
import PageTitle from "../components/PageTitle";

const lookups = [
  { path: "radna-mesta", label: "Radna mesta" },
  { path: "tipovi-firmi", label: "Tipovi firmi" },
  { path: "delatnosti", label: "Delatnosti" },
  { path: "tipovi-seminara", label: "Tipovi seminara" },
  { path: "mesta", label: "Mesta" },
] as const;

export default function Lookups() {
  const { entity } = useParams();
  const navigate = useNavigate();
  const current = lookups.find((l) => l.path === entity);

  if (!current) {
    return <Navigate to={`/sifarnici/${lookups[0].path}`} replace />;
  }

  return (
    <Box mt={3} mb={5}>
      <PageTitle title="Šifarnici" />
      <Box sx={{ display: "flex", gap: 3 }}>
        <Tabs
          orientation="vertical"
          value={current.path}
          onChange={(_e, path: string) => navigate(`/sifarnici/${path}`)}
          sx={{ borderRight: 1, borderColor: "divider", flexShrink: 0 }}
        >
          {lookups.map((l) => (
            <Tab key={l.path} value={l.path} label={l.label} />
          ))}
        </Tabs>
        <Box sx={{ flexGrow: 1 }}>
          {current.path === "radna-mesta" ? (
            <RadnoMestoTable />
          ) : current.path === "tipovi-firmi" ? (
            <TipFirmeTable />
          ) : current.path === "delatnosti" ? (
            <DelatnostTable />
          ) : current.path === "tipovi-seminara" ? (
            <TipSeminaraTable />
          ) : (
            <MestoTable />
          )}
        </Box>
      </Box>
    </Box>
  );
}
