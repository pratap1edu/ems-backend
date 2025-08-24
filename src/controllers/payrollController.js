// Download payslip PDF
exports.downloadPayslip = async (req, res, next) => {
  try {
    const payroll = await Payroll.findById(req.params.id);
    if (!payroll || !payroll.payslipUrl) {
      return res.status(404).json({ message: "Payslip not found" });
    }
    const filePath = path.join(__dirname, "../../", payroll.payslipUrl);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Payslip file not found" });
    }
    res.download(filePath, (err) => {
      if (err) next(err);
    });
  } catch (err) {
    next(err);
  }
};
// Export PF data for all payrolls (CSV)
exports.exportPF = async (req, res, next) => {
  try {
    if (!["accountant", "admin"].includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const payrolls = await Payroll.find().populate("employee");
    let csv = "Employee Name,Employee ID,PF Amount,PF Account\n";
    payrolls.forEach((p) => {
      csv += `${p.employee.name},${p.employee._id},${p.statutory.pf || ""},${
        p.statutory.pfAccount || ""
      }\n`;
    });
    res.header("Content-Type", "text/csv");
    res.attachment("pf_export.csv");
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

// Export ESI data for all payrolls (CSV)
exports.exportESI = async (req, res, next) => {
  try {
    if (!["accountant", "admin"].includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const payrolls = await Payroll.find().populate("employee");
    let csv = "Employee Name,Employee ID,ESI Amount,ESI Account\n";
    payrolls.forEach((p) => {
      csv += `${p.employee.name},${p.employee._id},${p.statutory.esi || ""},${
        p.statutory.esiAccount || ""
      }\n`;
    });
    res.header("Content-Type", "text/csv");
    res.attachment("esi_export.csv");
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

// Export GST data for all payrolls (CSV)
exports.exportGST = async (req, res, next) => {
  try {
    if (!["accountant", "admin"].includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const payrolls = await Payroll.find().populate("employee");
    let csv = "Employee Name,Employee ID,GST Amount,GST Account\n";
    payrolls.forEach((p) => {
      csv += `${p.employee.name},${p.employee._id},${p.statutory.gst || ""},${
        p.statutory.gstAccount || ""
      }\n`;
    });
    res.header("Content-Type", "text/csv");
    res.attachment("gst_export.csv");
    res.send(csv);
  } catch (err) {
    next(err);
  }
};
const Payroll = require("../models/Payroll");

exports.createPayroll = async (req, res, next) => {
  try {
    // Restrict to accountant/admin
    if (!["accountant", "admin"].includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Calculate salary breakdown
    const {
      ctc,
      allowances = [],
      deductions = [],
      statutory = {},
      employee,
    } = req.body;
    const basic = ctc * 0.4;
    const hra = basic * 0.5;
    const totalAllowances = allowances.reduce((sum, a) => sum + a.amount, 0);
    const totalDeductions = deductions.reduce((sum, d) => sum + d.amount, 0);
    const pf = statutory.pf || basic * 0.12;
    const esi = statutory.esi || ctc * 0.0175;
    const gst = statutory.gst || ctc * 0.18;
    const netPay = ctc + totalAllowances - totalDeductions - pf - esi - gst;

    const payroll = new Payroll({
      employee,
      ctc,
      basic,
      hra,
      allowances,
      deductions,
      netPay,
      statutory: { ...statutory, pf, esi, gst },
      auditTrail: [
        { action: "created", by: req.user.id, comment: "Payroll created" },
      ],
    });
    await payroll.save();
    res.status(201).json(payroll);
  } catch (err) {
    next(err);
  }
};

exports.getPayrolls = async (req, res) => {
  try {
    const payrolls = await Payroll.find().populate("employee");
    res.json(payrolls);
  } catch (err) {
    next(err);
  }
};

exports.getPayrollById = async (req, res) => {
  try {
    const payroll = await Payroll.findById(req.params.id).populate("employee");
    if (!payroll) return res.status(404).json({ message: "Payroll not found" });
    res.json(payroll);
  } catch (err) {
    next(err);
  }
};

exports.updatePayroll = async (req, res, next) => {
  try {
    if (!["accountant", "admin"].includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const { ctc, allowances = [], deductions = [], statutory = {} } = req.body;
    const basic = ctc * 0.4;
    const hra = basic * 0.5;
    const totalAllowances = allowances.reduce((sum, a) => sum + a.amount, 0);
    const totalDeductions = deductions.reduce((sum, d) => sum + d.amount, 0);
    const pf = statutory.pf || basic * 0.12;
    const esi = statutory.esi || ctc * 0.0175;
    const gst = statutory.gst || ctc * 0.18;
    const netPay = ctc + totalAllowances - totalDeductions - pf - esi - gst;

    const payroll = await Payroll.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        basic,
        hra,
        netPay,
        statutory: { ...statutory, pf, esi, gst },
        $push: {
          auditTrail: {
            action: "updated",
            by: req.user.id,
            comment: "Payroll updated",
          },
        },
      },
      { new: true }
    );
    if (!payroll) return res.status(404).json({ message: "Payroll not found" });
    res.json(payroll);
  } catch (err) {
    next(err);
  }
};
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

exports.generatePayslip = async (req, res, next) => {
  try {
    if (!["accountant", "admin"].includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const payroll = await Payroll.findById(req.params.id).populate("employee");
    if (!payroll) return res.status(404).json({ message: "Payroll not found" });

    // Generate PDF
    const doc = new PDFDocument();
    const payslipDir = path.join(__dirname, "../../payslips");
    if (!fs.existsSync(payslipDir)) fs.mkdirSync(payslipDir);
    const fileName = `payslip_${payroll.employee._id}_${Date.now()}.pdf`;
    const filePath = path.join(payslipDir, fileName);
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.fontSize(20).text("Payslip", { align: "center" });
    doc.moveDown();
    doc.fontSize(12).text(`Employee: ${payroll.employee.name}`);
    doc.text(`CTC: ₹${payroll.ctc}`);
    doc.text(`Basic: ₹${payroll.basic}`);
    doc.text(`HRA: ₹${payroll.hra}`);
    doc.text(
      `Allowances: ₹${payroll.allowances.reduce((sum, a) => sum + a.amount, 0)}`
    );
    doc.text(
      `Deductions: ₹${payroll.deductions.reduce((sum, d) => sum + d.amount, 0)}`
    );
    doc.text(`PF: ₹${payroll.statutory.pf}`);
    doc.text(`ESI: ₹${payroll.statutory.esi}`);
    doc.text(`GST: ₹${payroll.statutory.gst}`);
    doc.text(`Net Pay: ₹${payroll.netPay}`);
    doc.text(`Date: ${new Date().toLocaleDateString()}`);
    doc.end();

    stream.on("finish", async () => {
      payroll.payslipUrl = `/payslips/${fileName}`;
      payroll.auditTrail.push({
        action: "payslip_generated",
        by: req.user.id,
        comment: "Payslip generated",
      });
      await payroll.save();
      res.json({
        message: "Payslip generated",
        payslipUrl: payroll.payslipUrl,
      });
    });
    stream.on("error", (err) => next(err));
  } catch (err) {
    next(err);
  }
};

exports.deletePayroll = async (req, res) => {
  try {
    const payroll = await Payroll.findByIdAndDelete(req.params.id);
    if (!payroll) return res.status(404).json({ message: "Payroll not found" });
    res.json({ message: "Payroll deleted" });
  } catch (err) {
    next(err);
  }
};
