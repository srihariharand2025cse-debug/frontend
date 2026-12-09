import React, { useEffect, useState } from "react";
import { Title, Muted, Grid, Card, StatNumber, ErrorText } from "../styles";
import api, { getApiErrorMessage, getTaskCounts } from "../services/api";

export default function Analytics() {
  const [data, setData] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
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
      setError(getApiErrorMessage(requestError, "Unable to load analytics."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  return (
    <>
      <Title>Analytics</Title>
      <Muted>Simple overview of task progress.</Muted>
      {loading && <Muted>Loading analytics...</Muted>}
      {error && <ErrorText>{error}</ErrorText>}
      <Grid style={{ marginTop: 20 }}>
        <Card>
          <Muted>Total</Muted>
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
    </>
  );
}
