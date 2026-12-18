
"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  Image as ImageIcon,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  getSettingsByCategory,
  saveSettings,
} from "@/lib/api";

const INITIAL_FORM = {
  institution_name: "",
  institution_email: "",
  institution_phone: "",
  institution_website: "",
  institution_address: "",
  institution_city: "",
  institution_province: "",
  institution_postal_code: "",
  institution_country: "Canada",
  institution_logo: "",
};

const INPUT_CLASS =
  "w-full rounded-xl border border-[#E8E1EC] bg-white px-4 py-3 text-sm text-[#28212F] outline-none transition focus:border-[#4A2865] focus:ring-2 focus:ring-[#4A2865]/10";

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  icon: Icon,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-[#28212F]">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#817887]"
          />
        )}

        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${INPUT_CLASS} ${Icon ? "pl-10" : ""}`}
        />
      </div>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="rounded-xl bg-[#280047]/10 p-3 text-[#280047]">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="font-bold text-[#280047]">{title}</h2>
        <p className="mt-1 text-xs text-[#817887]">{description}</p>
      </div>
    </div>
  );
}

export default function GeneralSettingsPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const loadSettings = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await getSettingsByCategory("GENERAL");
      const settings = response.data || [];

      const updatedForm = { ...INITIAL_FORM };

      settings.forEach((setting) => {
        if (Object.prototype.hasOwnProperty.call(updatedForm, setting.key)) {
          updatedForm[setting.key] = String(setting.value ?? "");
        }
      });

      setForm(updatedForm);
    } catch (error) {
      setMessage(error.message || "Unable to load settings.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();

    if (!form.institution_name.trim()) {
      setMessage("Institution name is required.");
      setMessageType("error");
      return;
    }

    const settings = Object.entries(form).map(([key, value]) => ({
      key,
      value,
      category: "GENERAL",
      description: key.replaceAll("_", " "),
    }));

    setSaving(true);
    setMessage("");

    try {
      await saveSettings(settings);
      setMessage("Institution settings saved successfully.");
      setMessageType("success");
    } catch (error) {
      setMessage(error.message || "Unable to save settings.");
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw
          size={28}
          className="animate-spin text-[#280047]"
        />
      </div>
    );
  }

  return (
    <div className="space-y-7 px-4 py-6 pb-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#4A2865]">
            <Building2 size={17} />
            Settings / General
          </div>

          <h1 className="text-2xl font-bold text-[#280047] sm:text-3xl">
            General Settings
          </h1>

          <p className="mt-2 text-sm text-[#817887]">
            Manage your institution's basic information and contact details.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={loadSettings}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl border border-[#E8E1EC] bg-white px-4 py-3 text-sm font-semibold text-[#4A2865] hover:bg-[#F7F5F9]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            form="general-settings-form"
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-[#280047] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1C0035] disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Feedback */}
      {message && (
        <div
          className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${
            messageType === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {messageType === "success" ? (
            <CheckCircle2 size={19} />
          ) : (
            <AlertCircle size={19} />
          )}
          {message}
        </div>
      )}

      <form
        id="general-settings-form"
        onSubmit={handleSave}
        className="space-y-6"
      >
        {/* Institution Information */}
        <section className="rounded-2xl border border-[#E8E1EC] bg-white p-5 shadow-sm sm:p-7">
          <SectionHeading
            icon={Building2}
            title="Institution Information"
            description="Basic information about your institution."
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <InputField
                label="Institution Name *"
                value={form.institution_name}
                onChange={(value) =>
                  updateField("institution_name", value)
                }
                placeholder="Enter institution name"
                icon={Building2}
              />
            </div>

            <InputField
              label="Institution Email"
              type="email"
              value={form.institution_email}
              onChange={(value) =>
                updateField("institution_email", value)
              }
              placeholder="info@example.com"
              icon={Mail}
            />

            <InputField
              label="Contact Number"
              value={form.institution_phone}
              onChange={(value) =>
                updateField("institution_phone", value)
              }
              placeholder="+1 000 000 0000"
              icon={Phone}
            />

            <div className="sm:col-span-2">
              <InputField
                label="Website"
                type="url"
                value={form.institution_website}
                onChange={(value) =>
                  updateField("institution_website", value)
                }
                placeholder="https://www.example.com"
                icon={Globe}
              />
            </div>
          </div>
        </section>

        {/* Address Information */}
        <section className="rounded-2xl border border-[#E8E1EC] bg-white p-5 shadow-sm sm:p-7">
          <SectionHeading
            icon={MapPin}
            title="Address Information"
            description="Institution's official address."
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <InputField
                label="Street Address"
                value={form.institution_address}
                onChange={(value) =>
                  updateField("institution_address", value)
                }
                placeholder="Enter street address"
              />
            </div>

            <InputField
              label="City"
              value={form.institution_city}
              onChange={(value) =>
                updateField("institution_city", value)
              }
              placeholder="Enter city"
            />

            <InputField
              label="Province / State"
              value={form.institution_province}
              onChange={(value) =>
                updateField("institution_province", value)
              }
              placeholder="Enter province or state"
            />

            <InputField
              label="Postal Code"
              value={form.institution_postal_code}
              onChange={(value) =>
                updateField("institution_postal_code", value)
              }
              placeholder="Enter postal code"
            />

            <InputField
              label="Country"
              value={form.institution_country}
              onChange={(value) =>
                updateField("institution_country", value)
              }
              placeholder="Enter country"
            />
          </div>
        </section>

        {/* Institution Branding */}
        <section className="rounded-2xl border border-[#E8E1EC] bg-white p-5 shadow-sm sm:p-7">
          <SectionHeading
            icon={ImageIcon}
            title="Institution Branding"
            description="Configure your institution logo."
          />

          <InputField
            label="Institution Logo URL"
            value={form.institution_logo}
            onChange={(value) =>
              updateField("institution_logo", value)
            }
            placeholder="Enter a publicly accessible image URL"
            icon={ImageIcon}
          />

          {form.institution_logo && (
            <div className="mt-5">
              <p className="mb-3 text-sm font-semibold text-[#28212F]">
                Logo Preview
              </p>

              <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-[#E8E1EC] bg-[#F7F5F9] p-4">
                <img
                  src={form.institution_logo}
                  alt="Institution logo preview"
                  className="max-h-full max-w-full object-contain"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </div>
            </div>
          )}
        </section>

        {/* Bottom Save */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-[#280047] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1C0035] disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
