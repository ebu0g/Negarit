const User = require('../models/User');
const Report = require('../models/Report');

exports.assignReportToTechAdmin = async (report) => {
  try {
    // Find any technical admin (least recently active first)
    const techAdmin = await User.findOne({
      where: { role: 'technical_admin' },
      order: [['last_active', 'ASC']],
    });

    if (!techAdmin) {
      console.warn('No technical admin found in the system');
      return;
    }

    // Assign the report
    report.assigned_admin_id = techAdmin.id;
    await report.save();

    console.log(`Report ${report.id} assigned to tech admin ${techAdmin.id}`);
  } catch (err) {
    console.error('assignReportToTechAdmin error:', err);
  }
};
