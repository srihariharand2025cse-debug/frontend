import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HeaderRow,
  Title,
  Muted,
  Button,
  TaskGrid,
  Card,
  Badge,
  Row,
  Select,
  SecondaryButton,
  Empty,
  ErrorText,
} from "../styles";
import api, { getApiErrorMessage } from "../services/api";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [role, setRole] = useState("member");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyTaskId, setBusyTaskId] = useState("");
  const nav = useNavigate();

  async function load() {
    setLoading(true);
    setError("");

    try {
      const [tasksResponse, userResponse] = await Promise.all([
        api.get("/tasks"),
        api.get("/auth/me"),
      ]);
      const taskList = Array.isArray(tasksResponse.data)
        ? tasksResponse.data
        : tasksResponse.data.tasks;

      if (!Array.isArray(taskList)) {
        throw new Error("The API returned an invalid task list.");
      }

      setTasks(taskList);
      setRole(userResponse.data.role || "member");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to load tasks."));
    } finally {
      setLoading(false);
    }
  }

  async function status(id, nextStatus) {
    setError("");
    setBusyTaskId(id);

    try {
      await api.put(`/tasks/${id}`, { status: nextStatus });
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to update the task."));
    } finally {
      setBusyTaskId("");
    }
  }

  async function remove(id) {
    setError("");
    setBusyTaskId(id);

    try {
      await api.delete(`/tasks/${id}`);
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to delete the task."));
    } finally {
      setBusyTaskId("");
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <HeaderRow>
        <div>
          <Title>{role === "admin" ? "All Tasks" : "My Tasks"}</Title>
          <Muted>View and manage task progress.</Muted>
        </div>
        {role === "admin" && (
          <Button onClick={() => nav("/tasks/create")}>+ Create Task</Button>
        )}
      </HeaderRow>
      {error && <ErrorText>{error}</ErrorText>}
      {loading ? (
        <Muted>Loading tasks...</Muted>
      ) : error ? null : tasks.length === 0 ? (
        <Empty>No tasks found.</Empty>
      ) : (
        <TaskGrid>
          {tasks.map((task) => (
            <Card key={task._id}>
              <Row>
                <Badge $type={task.priority}>
                  {task.priority?.toUpperCase()}
                </Badge>
                <Badge>{task.status?.replace("_", " ").toUpperCase()}</Badge>
              </Row>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <Muted>Assigned to: {task.assignedTo?.name || "—"}</Muted>
              {role === "admin" ? (
                <Row style={{ marginTop: 14 }}>
                  <SecondaryButton
                    onClick={() => remove(task._id)}
                    disabled={busyTaskId === task._id}
                  >
                    Delete
                  </SecondaryButton>
                </Row>
              ) : (
                <Row style={{ marginTop: 14 }}>
                  <Select
                    value={task.status}
                    onChange={(event) => status(task._id, event.target.value)}
                    disabled={busyTaskId === task._id}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </Select>
                </Row>
              )}
            </Card>
          ))}
        </TaskGrid>
      )}
    </>
  );
}
