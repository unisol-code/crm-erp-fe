import React, { useEffect, useState, useMemo } from "react";
import BreadCrumb from "../../../../../components/uiComponents/breadcrumb/BreadCrumb";
import { useTheme } from "../../../../../hooks/theme/useTheme";
import LoaderSpinner from "../../../../../components/uiComponents/loader/LoaderSpinner";
import DataTable from "../../../../../components/uiComponents/dataTable/DataTable";
import useMonthlyPlanning from "../../../../../hooks/salesExecutiveHook/customerVisitPlan/useMonthlyPlanning";

const DoctorDiscontinuePlanning = () => {
  const { theme } = useTheme();
  const { loading, fetchDoctorDiscontinuedPlannings } = useMonthlyPlanning();
  const [discontinuedPlannings, setDiscontinuedPlannings] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetchDoctorDiscontinuedPlannings();
      if (res?.data) {
        setDiscontinuedPlannings(res.data);
      }
    };
    fetchData();
  }, []);

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const paginatedData = useMemo(() => {
    const start = (page - 1) * limit;
    return discontinuedPlannings.slice(start, start + limit);
  }, [discontinuedPlannings, page, limit]);

  const columns = [
    { key: "doctorName", header: "Doctor Name", align: "left" },
    { key: "organization", header: "Organization", align: "left" },
    { key: "planningDateTime", header: "Planning Date & Time", align: "left" },
    { key: "status", header: "Continuation Status", align: "center" },
    { key: "remark", header: "Remark", align: "left" },
    { key: "salesPerson", header: "Sales Person", align: "left" },
    { key: "designation", header: "Designation", align: "left" },
  ];

  const rows = paginatedData.map((planning) => ({
    doctorName: planning.nameOfDoctor || "N/A",
    organization: planning.selectOrganization || "N/A",
    planningDateTime: formatDateTime(planning.createPlanningForDate),
    status: planning.youWantToContinueWithDoctor || "N/A",
    remark: planning.remark || "N/A",
    salesPerson: planning.salesPersonName || "N/A",
    designation: planning.salesPersonDesignation || "N/A",
  }));

  return (
    <div className="w-full min-h-screen">
      <BreadCrumb
        linkText={[
          { text: "Customer Visit Plan" },
          { text: "Monthly Planning" },
          { text: "Doctor Discontinued Plannings" },
        ]}
      />

      <div className="p-4 bg-white rounded-2xl">
        <div className="flex justify-between gap-4 flex-wrap items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            Doctor Discontinued Plannings
          </h2>
        </div>

        <hr className="h-1 border-0 mb-6" style={{ backgroundColor: theme.secondaryColor }} />

        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          emptyMessage="No doctor discontinued plannings found."
          srNoStartIndex={(page - 1) * limit}
          pagination={{
            currentPage: page,
            totalItems: discontinuedPlannings.length,
            itemsPerPage: limit,
            totalPages: Math.max(Math.ceil(discontinuedPlannings.length / limit), 1),
          }}
          onPageChange={setPage}
          onItemsPerPageChange={(value) => { setLimit(value); setPage(1); }}
        />
      </div>
    </div>
  );
};

export default DoctorDiscontinuePlanning;
