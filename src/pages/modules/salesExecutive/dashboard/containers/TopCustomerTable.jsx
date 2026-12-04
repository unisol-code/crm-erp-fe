import React, { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  Paper,
  Box,
  CircularProgress,
} from "@mui/material";
import { useTheme } from "../../../../../hooks/theme/useTheme";
import useDashboard from "../../../../../hooks/salesExecutiveHook/dashboard/useDashboard";
import useDropdown from "../../../../../hooks/dropdown/useDropdown";
import Select from "react-select";

const getCategoryColor = (category) => {
  const map = {
    A: { bg: "#4caf50", text: "#fff" },
    B: { bg: "#2196f3", text: "#fff" },
    C: { bg: "#ff9800", text: "#fff" },
    D: { bg: "#f44336", text: "#fff" },
  };
  return map[category] || { bg: "#9e9e9e", text: "#fff" };
};

const TopCustomerTable = () => {
  const { theme } = useTheme();
  const { fetchTopCustomers, topCustomers, loading } = useDashboard();
  const { fetchSpeciality, speciality, fetchCityNames, cityNames } =
    useDropdown();
  const [selectedCity, setSelectedCity] = useState(null);
  const [selectedSpeciality, setSelectedSpeciality] = useState(null);

  console.log("topCustomers", topCustomers);

  useEffect(() => {
    fetchCityNames();
    fetchSpeciality();
  }, []);

  useEffect(() => {
    fetchTopCustomers(selectedCity?.value, selectedSpeciality?.value);
  }, [selectedCity?.value, selectedSpeciality?.value]);

  const cityOptions = useMemo(() => {
    if (!cityNames) return [];
    return cityNames.map((city) => ({ value: city, label: city }));
  }, [cityNames]);

  const specialityOptions = useMemo(() => {
    if (!speciality) return [];
    return speciality.map((spec) => ({ value: spec, label: spec }));
  }, [speciality]);

  return (
    <Card
      elevation={3}
      sx={{
        width: {
          xs: "100%",
          sm: "95%",
          md: "80%",
          lg: "60%",
          xl: "60%",
        },
        mx: "auto",
        borderRadius: 5,
      }}
    >
      <CardHeader
        sx={{ 
          backgroundColor: theme.secondaryColor,
          flexWrap: "wrap", // Allows the action area to wrap below title on mobile
          gap: 2,
          alignItems: "flex-start",
        }}
        title={
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: { xs: "1rem", sm: "1.1rem" },
              mt: { xs: 0.5, sm: 1 } // slight alignment fix
            }}
          >
            Top Customer
          </Typography>
        }
        action={
            <Box display="flex" gap={1} flexWrap="wrap"
              sx={{
                width: { xs: "100%", sm: "auto" }, // Take full width on mobile
                flexDirection: {
                  xs: "column",  // Mobile → stack vertically
                  sm: "row",     // Tablet → side by side
                },
                alignItems: {
                  xs: "stretch", // full width on mobile
                  sm: "center",
                },
                mt: { xs: 1, sm: 0 }
              }}>
              <Box sx={{ flex: 1, minWidth: { xs: "100%", sm: "120px" } }}>
                <Select
                  options={cityOptions}
                  value={selectedCity}
                  placeholder="Select City"
                  onChange={setSelectedCity}
                  isClearable
                  styles={{
                    container: (base) => ({ ...base, width: "100%" }),
                    menu: (base) => ({ ...base, zIndex: 9999 }),
                  }}
                />
              </Box>
              <Box sx={{ flex: 1, minWidth: { xs: "100%", sm: "160px" } }}>
                <Select
                  options={specialityOptions}
                  placeholder="Select Speciality"
                  isClearable
                  value={selectedSpeciality}
                  onChange={setSelectedSpeciality}
                  styles={{
                    container: (base) => ({ ...base, width: "100%" }),
                    menu: (base) => ({ ...base, zIndex: 9999 }),
                  }}
                />
              </Box>
            </Box>
        }
      />

      <CardContent sx={{ px: { xs: 1, sm: 2 } }}>
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            maxHeight: { xs: 350, sm: 400 },
            overflowY: "auto",
            overflowX: "auto", // Prevents table from breaking layout
            scrollbarWidth: "thin",
            pb: 8,
          }}
        >
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    textAlign: "center",
                    whiteSpace: "nowrap",
                    paddingX: { xs: 0.5, sm: 2 }, // Scaled padding
                    fontSize: { xs: "12px", sm: "14px" },
                  }}
                >
                  Sr No
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    textAlign: "center",
                    paddingX: { xs: 0.5, sm: 2 },
                    fontSize: { xs: "12px", sm: "14px" },
                  }}
                >
                  Hospital Name
                </TableCell>
                {/* <TableCell
                  sx={{
                    fontWeight: 600,
                    textAlign: "center",
                    paddingX: 0,
                  }}
                >
                  Category
                </TableCell> */}
                <TableCell
                  sx={{
                    fontWeight: 600,
                    textAlign: "center",
                    paddingX: { xs: 0.5, sm: 1 },
                    lineHeight: 1.2,
                    fontSize: { xs: "12px", sm: "14px" },
                  }}
                >
                  Total Visits
                  <br />
                  {/* Achieved */}
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    <Box py={2}>
                      <CircularProgress size={24} />
                    </Box>
                  </TableCell>
                </TableRow>
              ) : topCustomers?.topHospitals?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    <Typography variant="body2" color="text.secondary" py={2}>
                      No customer data available.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                topCustomers?.topHospitals?.map((customer, index) => {
                  const { bg, text } = getCategoryColor(customer.category);
                  const hospitalName = Array.isArray(customer?.hospital)
                    ? customer.hospital[0]
                    : customer?.hospital ?? "-";
                  return (
                    <TableRow key={index} hover>
                      <TableCell
                        align="center"
                        sx={{ borderBottom: "none", paddingY: 1.5 }}
                      >
                        <Avatar
                          sx={{
                            width: { xs: 24, sm: 32 }, // Smaller on mobile
                            height: { xs: 24, sm: 32 },
                            bgcolor: bg,
                            fontSize: { xs: 12, sm: 14 },
                            color: text,
                            margin: "0 auto",
                          }}
                        >
                          {index + 1}
                        </Avatar>
                      </TableCell>

                      <TableCell sx={{ borderBottom: "none" }} align="center">
                        <Typography
                          fontWeight={600}
                          fontSize={{ xs: "12px", sm: "14px" }}
                          sx={{ wordBreak: "break-word" }} // Allows long names to wrap instead of stretching table
                        >
                          {hospitalName}
                        </Typography>
                      </TableCell>

                      {/* <TableCell align="center" sx={{ borderBottom: "none" }}>
                        <Chip
                          label={customer.category || "-"}
                          size="small"
                          sx={{
                            bgcolor: bg,
                            color: text,
                            fontSize: 12,
                            fontWeight: "bold",
                          }}
                        />
                      </TableCell> */}
                      <TableCell align="center" sx={{ borderBottom: "none" }}>
                        <Typography variant="body2" fontSize={{ xs: "12px", sm: "14px" }}>
                          {customer.visitCount ?? 0}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
};

export default TopCustomerTable;