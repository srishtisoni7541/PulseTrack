import { createEmployee, getEmployeeById, getEmployees, updateEmployee } from "../services/employee.service.js";
import asyncHandler from "../utils/ayncHandler.js";


// POST: Create employee
export const createEmployeeController = asyncHandler(
  async (req, res) => {
    const employee = await createEmployee(
      req.user.organization,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Employee created successfully",
      data: employee,
    });
  }
);

// GET: Get all employees
export const getEmployeesController = asyncHandler(
  async (req, res) => {
    const result = await getEmployees(
      req.user.organization,
      req.query
    );

    res.status(200).json({
      success: true,
      message: "Employees fetched successfully",
      data: result,
    });
  }
);

// GET: Get employee by ID
export const getEmployeeByIdController = asyncHandler(
  async (req, res) => {
    const employee = await getEmployeeById(
      req.user.organization,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Employee fetched successfully",
      data: employee,
    });
  }
);

// PATCH: Update employee
export const updateEmployeeController = asyncHandler(
  async (req, res) => {
    const employee = await updateEmployee(
      req.user.organization,
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: employee,
    });
  }
);

// PATCH: Activate / Deactivate employee
export const updateEmployeeStatusController = asyncHandler(
  async (req, res) => {
    const employee = await updateEmployeeStatus(
      req.user.organization,
      req.params.id,
      req.body.isActive
    );

    res.status(200).json({
      success: true,
      message: `Employee ${employee.isActive ? "activated" : "deactivated"} successfully`,
      data: employee,
    });
  }
);
