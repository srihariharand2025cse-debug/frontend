import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Title,
  Muted,
  Card,
  Form,
  Field,
  Input,
  Textarea,
  Select,
  Button,
  ErrorText,
} from "../styles";
import api, { getApiErrorMessage } from "../services/api";

export default function CreateTask() {
  const nav = useNavigate();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    assignedTo: "",
  });
  const [error, setError] = useState("");

  async function loadUsers() {
    setLoadingUsers(true);
    setError("");

    try {
      const response = await api.get("/users");
      const userList = Array.isArray(response.data)
        ? response.data
        : response.data.users;

      if (!Array.isArray(userList)) {
        throw new Error("The API returned an invalid user list.");
      }

      setUsers(userList);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to load users."));
    } finally {
      setLoadingUsers(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      await api.post("/tasks", form);
      nav("/tasks");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to create the task."));
    } finally {
      setSaving(false);
    }
  }

  const availableUsers = users.filter((user) => !user.blocked);

  return (
    <>
      <Title>Create Task</Title>
      <Muted>Assign a task to a user.</Muted>
      {loadingUsers && <Muted>Loading users...</Muted>}
      {!loadingUsers && !error && availableUsers.length === 0 && (
        <Muted>No active users are available to assign.</Muted>
      )}
      <Card style={{ marginTop: 20 }}>
        <Form onSubmit={submit}>
          <Field>
            Title
            <Input name="title" value={form.title} onChange={change} required />
          </Field>
          <Field>
            Description
            <Textarea
              name="description"
              value={form.description}
              onChange={change}
              required
            />
          </Field>
          <Field>
            Priority
            <Select name="priority" value={form.priority} onChange={change}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </Field>
          <Field>
            Assign to
            <Select
              name="assignedTo"
              value={form.assignedTo}
              onChange={change}
              required
              disabled={loadingUsers || availableUsers.length === 0}
            >
              <option value="">Select user</option>
              {availableUsers.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.name} ({user.email})
                  </option>
              ))}
            </Select>
          </Field>
          {error && <ErrorText>{error}</ErrorText>}
          <Button
            type="submit"
            disabled={saving || loadingUsers || availableUsers.length === 0}
          >
            {saving ? "Creating task..." : "Create & Assign Task"}
          </Button>
        </Form>
      </Card>
    </>
  );
}
