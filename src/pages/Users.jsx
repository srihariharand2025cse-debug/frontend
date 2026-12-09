import React, { useEffect, useState } from "react";
import {
  Title,
  Muted,
  Card,
  Form,
  Field,
  Input,
  Button,
  Table,
  TableRow,
  DangerButton,
  SecondaryButton,
  ErrorText,
} from "../styles";
import api, { getApiErrorMessage } from "../services/api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyUserId, setBusyUserId] = useState("");

  async function load() {
    setLoading(true);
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
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function add(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      await api.post("/users", form);
      setForm({ name: "", email: "", password: "" });
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to add the user."));
    } finally {
      setSaving(false);
    }
  }

  async function block(id, blocked) {
    setError("");
    setBusyUserId(id);

    try {
      await api.put(`/users/${id}`, { blocked });
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to update the user."));
    } finally {
      setBusyUserId("");
    }
  }

  async function del(id) {
    setError("");
    setBusyUserId(id);

    try {
      await api.delete(`/users/${id}`);
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to delete the user."));
    } finally {
      setBusyUserId("");
    }
  }

  return (
    <>
      <Title>Users</Title>
      <Muted>Create and manage workspace users.</Muted>
      <Card style={{ margin: "20px 0" }}>
        <h3>Add User</h3>
        <Form onSubmit={add}>
          <Field>
            Name
            <Input name="name" value={form.name} onChange={change} required />
          </Field>
          <Field>
            Email
            <Input name="email" type="email" value={form.email} onChange={change} required />
          </Field>
          <Field>
            Temporary Password
            <Input name="password" type="password" value={form.password} onChange={change} required />
          </Field>
          <Button type="submit" disabled={saving}>
            {saving ? "Adding user..." : "Add User"}
          </Button>
        </Form>
      </Card>
      {error && <ErrorText>{error}</ErrorText>}
      {loading ? (
        <Muted>Loading users...</Muted>
      ) : users.length === 0 && !error ? (
        <Muted>No users found.</Muted>
      ) : null}
      <Table>
        <TableRow style={{ fontWeight: 800 }}>
          <div>Name</div><div>Email</div><div>Role</div><div>Status</div><div>Actions</div>
        </TableRow>
        {!loading && !error && users.map((user) => (
          <TableRow key={user._id}>
            <div>{user.name}</div>
            <div>{user.email}</div>
            <div>{user.role}</div>
            <div>{user.blocked ? "Blocked" : "Active"}</div>
            <div>
              {user.role !== "admin" && (
                <>
                  <SecondaryButton
                    onClick={() => block(user._id, !user.blocked)}
                    disabled={busyUserId === user._id}
                  >
                    {user.blocked ? "Unblock" : "Block"}
                  </SecondaryButton>{" "}
                  <DangerButton
                    onClick={() => del(user._id)}
                    disabled={busyUserId === user._id}
                  >
                    Delete
                  </DangerButton>
                </>
              )}
            </div>
          </TableRow>
        ))}
      </Table>
    </>
  );
}
