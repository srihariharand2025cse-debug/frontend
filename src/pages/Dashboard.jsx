import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HeaderRow,
  Title,
  Muted,
  Grid,
  Card,
  StatNumber,
  Button,
  ErrorText,
} from "../styles";
import api, { getApiErrorMessage, getTaskCounts } from "../services/api";

export default function Dashboard() {
  const [data, setData] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const nav = useNavigate();

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/tasks");
      const tasks = Array.isArray(response.data)
        ? response.data
        : response.data.tasks;

      if (!Array.isArray(tasks)) {
        throw new Error("The API returned an invalid task list.");
      }

      setData(getTaskCounts(tasks));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <>
      <HeaderRow>
        <div>
          <Title>Dashboard</Title>
          <Muted>Simple task management for your workspace.</Muted>
        </div>
        <Button onClick={() => nav("/tasks/create")}>+ Create Task</Button>
      </HeaderRow>
      {loading && <Muted>Loading dashboard...</Muted>}
      {error && <ErrorText>{error}</ErrorText>}
      <Grid>
        <Card>
          <Muted>Total Tasks</Muted>
          <StatNumber>{loading || error ? "—" : data.total}</StatNumber>
        </Card>
        <Card>
          <Muted>Pending</Muted>
          <StatNumber>{loading || error ? "—" : data.pending}</StatNumber>
        </Card>
        <Card>
          <Muted>In Progress</Muted>
          <StatNumber>{loading || error ? "—" : data.inProgress}</StatNumber>
        </Card>
        <Card>
          <Muted>Completed</Muted>
          <StatNumber>{loading || error ? "—" : data.completed}</StatNumber>
        </Card>
      </Grid>
      <Card>
        <h3>Quick overview</h3>
        <p>Use Tasks to manage work in your workspace.</p>
      </Card>
    </>
  );
}
