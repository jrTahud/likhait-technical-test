/**
 * Form component for adding/editing expenses
 */

import React , { useState, useEffect } from "react";
import { ExpenseFormData } from "../types";
// import { EXPENSE_CATEGORIES } from "../constants/categories";
import { fetchCategories } from "../services/api";
import { TextField, SelectBox, Button } from "../vibes";
import { useExpenseForm } from "../hooks/useExpenseForm";

interface ExpenseFormProps {
  initialData?: Partial<ExpenseFormData>;
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

export function ExpenseForm({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = "Add Expense",
}: ExpenseFormProps) {

  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchCategoriesData();
  }, []);

  const { formData, errors, isSubmitting, handleChange, handleSubmit } =
    useExpenseForm({
      initialData,
      onSubmit,
    });

  const formStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: "flex",
    gap: "0.5rem",
    marginTop: "0.5rem",
  }; 

   //fetch categories from the backend and set them in the state
  const fetchCategoriesData = async () => {
    try {
      const data = await fetchCategories();

      let sorted = data.sort((a, b) => a.id - b.id);

      sorted = sorted.filter((c) => c.name !== "Other").concat(
        sorted.filter((c) => c.name === "Other")
      );

      const names = sorted.map((c) => c.name);
      setCategories(names);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const categoryOptions = categories.map((category) => ({
    value: category,
    label: category,
  }));

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <TextField
        label="Amount"
        type="number"
        step="0.01"
        placeholder="0.00"
        value={formData.amount}
        onChange={(e) => handleChange("amount", e.target.value)}
        error={errors.amount}
        fullWidth
        required
      />

      <TextField
        label="Description"
        type="text"
        placeholder="Enter description"
        value={formData.description}
        onChange={(e) => handleChange("description", e.target.value)}
        error={errors.description}
        fullWidth
        required
      />

      <SelectBox
        label="Category"
        options={categoryOptions}
        value={formData.category}
        onChange={(e) => handleChange("category", e.target.value)}
        error={errors.category}
        fullWidth
        required
      />

      <TextField
        label="Date"
        type="date"
        value={formData.date}
        onChange={(e) => {
          const value = e.target.value;
          const today = new Date().toISOString().split("T")[0];
          // trigger error if date is > today/current date
          if (value > today) {
            handleChange("date", value);
            errors.date = "You can't have spent money on a future date";
          } else {
            handleChange("date", value);
            errors.date = undefined;
          }
        }}
        error={errors.date}
        fullWidth
        required
        // set max date to today/current date to disable future dates selection
        max={new Date().toISOString().split("T")[0]}
      />

      <div style={buttonGroupStyle}>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          fullWidth
        >
          {isSubmitting ? "Submitting..." : submitLabel}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
