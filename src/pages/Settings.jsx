import React, { useEffect, useState } from "react";
import {
  Title,
  Muted,
  Card,
  Form,
  Field,
  Input,
  Button,
  ErrorText,
} from "../styles";
import api, { getApiErrorMessage } from "../services/api";

export default function Settings() {
  const [user, setUser] = useState({ name: "", email: "" });
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadUser() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/users/me");
      const profile = response.data.user || response.data;

      if (!profile || typeof profile !== "object") {
        throw new Error("The API returned an invalid user profile.");
      }

      setUser(profile);
      setName(profile.name || "");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to load your profile."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUser();
  }, []);

  async function save(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const response = await api.put("/users/me", { name });
      const profile = response.data.user || response.data;

      if (!profile || typeof profile !== "object") {
        throw new Error("The API returned an invalid user profile.");
      }

      setUser(profile);
      setName(profile.name || name);
      setMessage("Profile updated.");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to save your profile."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Title>Settings</Title>
      <Muted>Manage your basic profile details.</Muted>
      {loading && <Muted>Loading profile...</Muted>}
      <Card style={{ marginTop: 20 }}>
        <Form onSubmit={save}>
          <Field>
            Name
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              disabled={loading || saving}
            />
          </Field>
          <Field>
            Email
            <Input value={user.email || ""} disabled />
          </Field>
          <Button type="submit" disabled={loading || saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
          {message && <div>{message}</div>}
          {error && <ErrorText>{error}</ErrorText>}
        </Form>
      </Card>
    </>
  );
}
