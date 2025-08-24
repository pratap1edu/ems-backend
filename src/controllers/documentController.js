const Document = require("../models/Document");

const path = require("path");
const fs = require("fs");

// Upload document
exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    const { employee, name, type, accessLevel } = req.body;
    const document = new Document({
      employee,
      name,
      type,
      filePath: req.file.path,
      uploadedBy: req.user._id,
      accessLevel,
      audit: [{ action: "uploaded", by: req.user._id, date: new Date() }],
    });
    await document.save();
    res.status(201).json(document);
  } catch (err) {
    next(err);
  }
};

// Download document
exports.downloadDocument = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document)
      return res.status(404).json({ message: "Document not found" });
    // Access control: only allowed roles can download
    // Add logic as needed
    res.download(path.resolve(document.filePath));
  } catch (err) {
    next(err);
  }
};

// List documents by employee/type
exports.listDocuments = async (req, res, next) => {
  try {
    const { employee, type } = req.query;
    const query = {};
    if (employee) query.employee = employee;
    if (type) query.type = type;
    const docs = await Document.find(query).populate("employee uploadedBy");
    res.json(docs);
  } catch (err) {
    next(err);
  }
};

// Delete document
exports.deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findByIdAndDelete(req.params.id);
    if (!document)
      return res.status(404).json({ message: "Document not found" });
    // Remove file from local storage
    fs.unlink(document.filePath, (err) => {});
    res.json({ message: "Document deleted" });
  } catch (err) {
    next(err);
  }
};

exports.getDocuments = async (req, res) => {
  try {
    const documents = await Document.find().populate("employee");
    res.json(documents);
  } catch (err) {
    next(err);
  }
};

exports.getDocumentById = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id).populate(
      "employee"
    );
    if (!document)
      return res.status(404).json({ message: "Document not found" });
    res.json(document);
  } catch (err) {
    next(err);
  }
};

exports.updateDocument = async (req, res) => {
  try {
    const document = await Document.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!document)
      return res.status(404).json({ message: "Document not found" });
    res.json(document);
  } catch (err) {
    next(err);
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const document = await Document.findByIdAndDelete(req.params.id);
    if (!document)
      return res.status(404).json({ message: "Document not found" });
    res.json({ message: "Document deleted" });
  } catch (err) {
    next(err);
  }
};
