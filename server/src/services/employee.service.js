
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import ApiError from "../utils/apiError.js";


const createEmployee = async (organizationId, data) => {
  const { name, email, password, employeeCode, department, jobTitle } = data;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "Email is already registered");
  }

  if (employeeCode) {
    const existingEmployee = await User.findOne({
      organization: organizationId,
      employeeCode,
    });

    if (existingEmployee) {
      throw new ApiError(409, "Employee code already exists");
    }
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const employee = await User.create({
    organization: organizationId,
    name,
    email,
    passwordHash,
    employeeCode,
    department,
    jobTitle,
    role: "employee",
    isActive: true,
  });

  return {
    id: employee._id,
    name: employee.name,
    email: employee.email,
    employeeCode: employee.employeeCode,
    department: employee.department,
    jobTitle: employee.jobTitle,
    role: employee.role,
    isActive: employee.isActive,
    createdAt: employee.createdAt,
  };
};

const getEmployees = async (organizationId, query) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {
    organization: organizationId,
    role: "employee",
  };

  if (query.status === "active") {
    filter.isActive = true;
  } else if (query.status === "inactive") {
    filter.isActive = false;
  }

  if (query.search?.trim()) {
    const search = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { employeeCode: { $regex: search, $options: "i" } },
      { department: { $regex: search, $options: "i" } },
    ];
  }

  const [employees, total] = await Promise.all([
    User.find(filter)
      .select("name email employeeCode department jobTitle role isActive createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  return {
    employees,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getEmployeeById = async (organizationId, employeeId) => {
  if (!mongoose.isValidObjectId(employeeId)) {
    throw new ApiError(400, "Invalid employee ID");
  }

  const employee = await User.findOne({
    _id: employeeId,
    organization: organizationId,
    role: "employee",
  })
    .select("-passwordHash -tokenVersion")
    .lean();

  if (!employee) {
    throw new ApiError(404, "Employee not found");
  }

  return employee;
};

const updateEmployee = async (organizationId, employeeId, data) => {
  if (!mongoose.isValidObjectId(employeeId)) {
    throw new ApiError(400, "Invalid employee ID");
  }

  const employee = await User.findOne({
    _id: employeeId,
    organization: organizationId,
    role: "employee",
  });

  if (!employee) {
    throw new ApiError(404, "Employee not found");
  }

  if (data.email && data.email !== employee.email) {
    const existingUser = await User.findOne({ email: data.email });

    if (existingUser) {
      throw new ApiError(409, "Email is already registered");
    }
  }

  if (data.employeeCode && data.employeeCode !== employee.employeeCode) {
    const existingCode = await User.findOne({
      organization: organizationId,
      employeeCode: data.employeeCode,
      _id: { $ne: employeeId },
    });

    if (existingCode) {
      throw new ApiError(409, "Employee code already exists");
    }
  }

  const allowedFields = [
    "name",
    "email",
    "employeeCode",
    "department",
    "jobTitle",
  ];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      employee[field] = data[field];
    }
  }

  await employee.save();

  return {
    id: employee._id,
    name: employee.name,
    email: employee.email,
    employeeCode: employee.employeeCode,
    department: employee.department,
    jobTitle: employee.jobTitle,
    role: employee.role,
    isActive: employee.isActive,
    updatedAt: employee.updatedAt,
  };
};

const updateEmployeeStatus = async (organizationId, employeeId, isActive) => {
  if (!mongoose.isValidObjectId(employeeId)) {
    throw new ApiError(400, "Invalid employee ID");
  }

  const employee = await User.findOneAndUpdate(
    {
      _id: employeeId,
      organization: organizationId,
      role: "employee",
    },
    {
      $set: { isActive },
      ...(isActive ? {} : { $inc: { tokenVersion: 1 } }),
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("name email role isActive");

  if (!employee) {
    throw new ApiError(404, "Employee not found");
  }

  return employee;
};

export {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  updateEmployeeStatus,
};
