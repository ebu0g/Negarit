// src/services/assignmentService.js
const { Op } = require('sequelize');
const User = require('../models/User');
const Report = require('../models/Report');
const { sendSMS } = require('./notificationService');

/**
 * Assign a newly created report to a Technical Admin.
 *
 * Strategy:
 *  1. Try to find an active tech admin covering the same region as the report.
 *  2. Among eligible admins, pick the one with the fewest currently-open reports
 *     (least workload) — this is a fair round-robin approximation.
 *  3. If no region-match exists, fall back to ANY active tech admin with the
 *     lowest workload.
 *  4. Notify the assigned admin via SMS.
 */
exports.assignReportToTechAdmin = async (report) => {
  try {
    const reportRegion = report.region || null;

    // ── 1. Gather eligible admins (active, verified)
    const allAdmins = await User.findAll({
      where: {
        role: 'technical_admin',
        status: 'active',
        verified: true,
      },
    });

    if (!allAdmins.length) {
      console.warn(`[Assignment] No active technical admins — report #${report.id} unassigned`);
      return;
    }

    // ── 2. Region-match filter
    let candidates = allAdmins.filter((admin) => {
      const loc = admin.location;
      return loc && loc.region && loc.region === reportRegion;
    });

    // ── 3. Fallback to all admins if no regional match
    if (!candidates.length) {
      console.warn(`[Assignment] No regional match for "${reportRegion}" — using global pool`);
      candidates = allAdmins;
    }

    // ── 4. Count open reports per candidate (Pending or In Progress)
    const workloads = await Promise.all(
      candidates.map(async (admin) => {
        const openCount = await Report.count({
          where: {
            assigned_admin_id: admin.id,
            status: { [Op.in]: ['Pending', 'In Progress', 'Assigned'] },
          },
        });
        return { admin, openCount };
      })
    );

    // ── 5. Pick the admin with the smallest workload
    workloads.sort((a, b) => a.openCount - b.openCount);
    const chosen = workloads[0].admin;

    // ── 6. Assign
    report.assigned_admin_id = chosen.id;
    await report.save();

    console.log(`[Assignment] Report #${report.id} → TechAdmin #${chosen.id} (${chosen.full_name})`);

    // ── 7. Notify assigned admin via SMS
    if (chosen.phone_number) {
      const msg =
        `[Negarit] New ${report.urgency || ''} ${report.type} report assigned to you.\n` +
        `Location: ${report.city || report.region || 'Unknown'}. Check your Alerts Inbox.`;
      await sendSMS(chosen.phone_number, msg);
    }
  } catch (err) {
    console.error('[Assignment] assignReportToTechAdmin error:', err.message);
  }
};
