import { useRecoilState } from "recoil";
import { useState, useRef } from "react";
import useFetch from "../../useFetch";
import conf from "../../../config/index";
import { toast } from "react-toastify";
import { monthlyPlanningDetailsStateAtom, monthlyPlanningListStateAtom, monthWisePlanningStateAtom, oneMonthPlanningStateAtom ,monthlySummaryStateAtom, targetSheetYearlySummaryStateAtom, teamWiseYearlyPlanningStateAtom, teamWiseMonthMonthlyPlanningStateAtom} from "../../../state/mothlyPlanningState/monthlyPlanningState.js";
import Swal from "sweetalert2";
import { confirmAlert } from "../../../utils/alertToast";

const useMonthlyPlanning = () => {
    const [fetchData] = useFetch();
    const [loading, setLoading] = useState(false);
    const [monthlyPlanningList, setMonthlyPlanningList] = useRecoilState(monthlyPlanningListStateAtom);
    const [oneMonthPlanningList, setOneMonthPlanningList] = useRecoilState(oneMonthPlanningStateAtom);
    const [monthlyPlanningDetails, setMonthlyPlanningDetails] = useRecoilState(monthlyPlanningDetailsStateAtom)
    const [monthWisePlanning, setMonthWisePlanning] = useRecoilState(monthWisePlanningStateAtom);
    const [monthlySummary, setMonthlySummary] = useRecoilState(monthlySummaryStateAtom);
    const [targetSheetYearlySummary, setTargetSheetYearlySummary] = useRecoilState(targetSheetYearlySummaryStateAtom);
    const [teamWiseYearlyPlanning, setTeamWiseYearlyPlanning] = useRecoilState(teamWiseYearlyPlanningStateAtom);
    const [teamWiseMonthMonthlyPlanning, setTeamWiseMonthMonthlyPlanning] = useRecoilState(teamWiseMonthMonthlyPlanningStateAtom);
    const [reasonWhyDoctorSaidNo, setReasonWhyDoctorSaidNo] = useState(null);
    const [reasonLoading, setReasonLoading] = useState(false);
    // Guards against a stale in-flight yearly-summary response overwriting a newer one
    const yearlySummaryReqIdRef = useRef(0);
    const fetchMonthlyPlanningList = async (page, limit, fromDate, toDate) => {
        setLoading(true);
        try {
            const res = await fetchData({
                method: "GET",
                url: `${conf.apiBaseUrl}planning/get-allmonthlyplannings?page=${page}&limit=${limit}&fromDate=${fromDate}&toDate=${toDate}`
            });
            if (res) {
                setMonthlyPlanningList(res);
            }
        } catch (err) {
            console.error("Error while fetching monthly planning list:", err);
            toast.error("Failed to fetch monthly planning list");
        } finally {
            setLoading(false);
        }
    };

    const fetchMonthWisePlanning = async (page, limit,_id, month, year) => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (page) params.append("page", page);
            if (limit) params.append("limit", limit);
            if (_id) params.append("_id", _id);
            if (month) params.append("month", month);
            if (year) params.append("year", year);
            const res = await fetchData({
                method: "GET",
                url: `${conf.apiBaseUrl}planning/get-allmonthlyplanningsbymonth-summary?${params.toString()}`
            });
            if (res) {
                setMonthWisePlanning(res);
            }
        } catch (err) {
            console.error("Error while fetching month-wise planning:", err);
            toast.error("Failed to fetch month-wise planning");
        } finally {
            setLoading(false);
        }
    };

    const fetchTeamWiseYearlyPlanning = async (year, id) => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (year) params.append("year", year);
            if (id) params.append("_id", id);
            const res = await fetchData({
                method: "GET",
                url: `${conf.apiBaseUrl}planning/team-wise-yearly-planning?${params.toString()}`
            });
            if (res) {
                setTeamWiseYearlyPlanning(res);
            }
        } catch (err) {
            console.error("Error while fetching team-wise yearly planning:", err);
            toast.error("Failed to fetch team-wise yearly planning");
        } finally {
            setLoading(false);
        }
    };

    const fetchTeamWiseMonthMonthlyPlanning = async (id) => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (id) params.append("_id", id);
            const res = await fetchData({
                method: "GET",
                url: `${conf.apiBaseUrl}planning/team-wise-month-monthly-planning?${params.toString()}`
            });
            if (res) {
                setTeamWiseMonthMonthlyPlanning(res);
            }
        } catch (err) {
            console.error("Error while fetching team-wise month monthly planning:", err);
            toast.error("Failed to fetch team-wise month monthly planning");
        } finally {
            setLoading(false);
        }
    };

    const resetTeamWiseMonthMonthlyPlanning = () => {
        setTeamWiseMonthMonthlyPlanning(null);
    };

         const fetchMonthlySummary = async (id, month, year, type) => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (month) params.append("month", month);
            if (year) params.append("year", year);
            // if (type) params.append("type", type);
                    if (type) {
            params.append(type, "true");
        }
            const res = await fetchData({
                method: "GET",
                url: `${conf.apiBaseUrl}monthlyPlanning/totalCallRecordsforHospitalandDoctor/${id}?${params.toString()}`
            });
            if (res) {
                setMonthlySummary(res);
            }
        } catch (err) {
            console.error("Error while fetching monthly summary:", err);
            toast.error("Failed to fetch monthly summary");
        } finally {
            setLoading(false);
        }
    };

const fetchTargetSheetYearlySummary = async ({ organization, individualName, productName, year } = {}) => {
  const reqId = ++yearlySummaryReqIdRef.current;
  try {
    const params = new URLSearchParams();
    if (organization) params.append("organization", organization);
    if (individualName) params.append("individualName", individualName);
    // Handle productName - can be string or array
    if (productName) {
      if (Array.isArray(productName)) {
        productName.forEach((product) => {
          if (product) params.append("productName", product);
        });
      } else {
        params.append("productName", productName);
      }
    }
    if (year) params.append("year", year);
    const res = await fetchData({
      method: "GET",
      url: `${conf.apiBaseUrl}targets/target-sheet-yearly-summary-for-planning?${params.toString()}`
    });
    if (res) {
      // Ignore stale responses (a newer request/reset happened while this was in flight)
      if (reqId === yearlySummaryReqIdRef.current) {
        setTargetSheetYearlySummary(res);
      }
      return res;
    }
  } catch (err) {
    console.error("Error while fetching target sheet yearly summary:", err);
    toast.error("Failed to fetch target sheet yearly summary");
  }
};

const resetTeamWiseYearlyPlanning = () => {
  setTeamWiseYearlyPlanning(null);
};


    const resetTargetSheetYearlySummary = () => {
        yearlySummaryReqIdRef.current += 1; // invalidate any in-flight fetch
        setTargetSheetYearlySummary(null);
    };


    const fetchOneMonthPlanningList = async (page, limit,_id, month, year, doctorName, organizationName, createPlanningForDate) => {
        setOneMonthPlanningList(null);
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (page) params.append("page", page);
            if (limit) params.append("limit", limit);
            if (_id) params.append("_id", _id);
            if (month) params.append("month", month);
            if (year) params.append("year", year);
            if (doctorName) params.append("doctorName", doctorName);
            if (organizationName) params.append("organizationName", organizationName);
            if (createPlanningForDate) params.append("createPlanningForDate", createPlanningForDate);

            const res = await fetchData({
                method: "GET",
                url: `${conf.apiBaseUrl}planning/get-allmonthlyplanningsbymonth?${params.toString()}`
            });
            if (res) {
                console.log(res);
                setOneMonthPlanningList(res);
            }
        } catch (err) {
            console.error("Error while fetching one month planning list:", err);
        } finally {
            setLoading(false);
        }
    }

    const fetchMonthlyPlanningDetailsById = async (id) => {
        setLoading(true);
        try {
            const res = await fetchData({
                method: "GET",
                url: `${conf.apiBaseUrl}planning/get-monthlyplanningbyid/${id}`
            });
            if (res) {
                console.log(res);
                setMonthlyPlanningDetails(res);
            }
        } catch (err) {
            console.error("Error while fetching planning details:", err);
            toast.error("Failed to fetch planning details");
        } finally {
            setLoading(false);
        }
    }

    const resetOneMonthPlanningList = () => {
        setOneMonthPlanningList(null)
    }

    const resetMonthlyPlanningDetails = () => {
        setMonthlyPlanningDetails(null);
    }

    const createMonthlyPlanning = async (data) => {
        setLoading(true);
        try {
            const res = await fetchData({
                method: "POST",
                url: `${conf.apiBaseUrl}planning/create-monthlyplanning`,
                data: data,
            });
            if (res) {
                toast.success(res?.message);
                return res;
            } else {
                throw new Error(res?.message);
            }
        } catch (error) {
            console.error("Error creating monthly planning:", error);
            toast.error(error.response?.data?.message);
        } finally {
            setLoading(false);
        }
    };

    const updateMonthlyPlanning = async (id, data) => {
        setLoading(true);
        try {
            const res = await fetchData({
                method: "PUT",
                url: `${conf.apiBaseUrl}planning/update-monthlyplanning/${id}`,
                data: data,
            });
            if (res) {
                toast.success(res?.message);
                return res;
            } else {
                throw new Error(res?.message);
            }
        } catch (error) {
            console.error("Error updating monthly planning:", error);
            toast.error(error.response?.data?.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteMonthlyPlanning = async (id) => {
        const confirm = await confirmAlert("Are you sure you want to delete this monthly planning?",);
        if (!confirm) return;
        if (confirm.isConfirmed) {
            try {
                setLoading(true);
                const res = await fetchData({
                    method: "DELETE",
                    url: `${conf.apiBaseUrl}planning/delete-monthlyplanning/${id}`,
                });
                if (res) {
                    Swal.fire({
                        title: "Deleted!",
                        text: res?.message,
                        icon: "success",
                        confirmButtonText: "Okay",
                    });
                    setLoading(false);
                    return res;
                }
            } catch (error) {
                console.error("Error deleting monthly planning:", error);
                toast.error(error.response?.data?.error);
                setLoading(false);
            } finally {
                setLoading(false);
            }
        }
    };

    const fetchReasonWhyDoctorSaidNo = async () => {
        setReasonLoading(true);
        try {
            const res = await fetchData({
                method: "GET",
                url: `${conf.apiBaseUrl}planning/reason-why-doctor-said-no`
            });
            if (res) {
                setReasonWhyDoctorSaidNo(res);
            }
        } catch (err) {
            console.error("Error while fetching reason why doctor said no:", err);
            toast.error("Failed to fetch reason why doctor said no");
        } finally {
            setReasonLoading(false);
        }
    };

    const fetchDoctorDiscontinuedPlannings = async (id) => {
        setLoading(true);
        try {
            const res = await fetchData({
                method: "GET",
                url: `${conf.apiBaseUrl}planning/doctor-discontinued-plannings${id ? `/${id}` : ""}`
            });
            if (res) {
                setMonthlyPlanningDetails(res);
                return res;
            }
        } catch (err) {
            console.error("Error while fetching doctor discontinued plannings:", err);
            toast.error("Failed to fetch doctor discontinued plannings");
        } finally {
            setLoading(false);
        }
    };

    return {
        monthlyPlanningList,
        loading,
        fetchMonthlyPlanningList,
        fetchOneMonthPlanningList,
        oneMonthPlanningList,
        fetchMonthlyPlanningDetailsById,
        monthlyPlanningDetails,
        createMonthlyPlanning,
        resetMonthlyPlanningDetails,
        resetOneMonthPlanningList,
        deleteMonthlyPlanning,
        updateMonthlyPlanning,
        fetchMonthWisePlanning,
        monthWisePlanning,fetchMonthlySummary,monthlySummary,
        fetchTargetSheetYearlySummary,
        targetSheetYearlySummary,
        resetTargetSheetYearlySummary,
        teamWiseYearlyPlanning,
        fetchTeamWiseYearlyPlanning,
        resetTeamWiseYearlyPlanning,
        teamWiseMonthMonthlyPlanning,
        fetchTeamWiseMonthMonthlyPlanning,
        resetTeamWiseMonthMonthlyPlanning,
        reasonWhyDoctorSaidNo,
        fetchReasonWhyDoctorSaidNo,
        reasonLoading,
        fetchDoctorDiscontinuedPlannings
    };
};

export default useMonthlyPlanning