const PDFDocument = require('pdfkit');

function buildResumePdfStream(resumeData, templateSlug = 'ats-classic') {
  const doc = new PDFDocument({ size: 'A4', margin: 48, info: { Title: `${resumeData.fullName || 'Resume'} — PORTIFY` } });

  const accentMap = {
    'ats-classic': '#1E293B',
    'modern-violet': '#6D28D9',
    'cyan-tech': '#0E7490',
    'minimal-serif': '#0F172A',
  };
  const accent = accentMap[templateSlug] || '#1E293B';
  const muted = '#475569';
  const lineCol = '#CBD5E1';

  const drawSectionHeading = (title) => {
    doc.moveDown(0.75);
    doc.font('Helvetica-Bold').fontSize(10.5).fillColor(accent).text(title.toUpperCase(), { characterSpacing: 1 });
    const y = doc.y + 2;
    doc.strokeColor(accent).lineWidth(0.8).moveTo(48, y).lineTo(doc.page.width - 48, y).stroke();
    doc.moveDown(0.45);
  };

  // Header
  doc.font('Helvetica-Bold').fontSize(22).fillColor('#0F172A').text(resumeData.fullName || 'Your Name');
  if (resumeData.professionalTitle) {
    doc.font('Helvetica').fontSize(11.5).fillColor(accent).text(resumeData.professionalTitle);
  }
  const contactParts = [resumeData.email, resumeData.phone, resumeData.location, resumeData.linkedinUrl, resumeData.githubUrl]
    .filter(Boolean);
  if (contactParts.length > 0) {
    doc.moveDown(0.2);
    doc.font('Helvetica').fontSize(8.8).fillColor(muted).text(contactParts.join('  •  '));
  }

  // Summary
  if (resumeData.summary) {
    drawSectionHeading('Professional Summary');
    doc.font('Helvetica').fontSize(9.5).fillColor('#1E293B').text(resumeData.summary, { lineGap: 2 });
  }

  // Skills
  if (Array.isArray(resumeData.skills) && resumeData.skills.length > 0) {
    drawSectionHeading('Technical & Core Skills');
    const grouped = {};
    for (const s of resumeData.skills) {
      const cat = s.category || 'TECHNICAL';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(typeof s === 'string' ? s : s.name);
    }
    for (const [cat, items] of Object.entries(grouped)) {
      doc.font('Helvetica-Bold').fontSize(9.2).fillColor('#0F172A').text(`${cat}: `, { continued: true });
      doc.font('Helvetica').fontSize(9.2).fillColor('#334155').text(items.join(', '));
    }
  }

  // Experience
  if (Array.isArray(resumeData.experiences) && resumeData.experiences.length > 0) {
    drawSectionHeading('Experience');
    resumeData.experiences.forEach((exp, idx) => {
      if (idx > 0) doc.moveDown(0.45);
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#0F172A').text(`${exp.jobTitle || 'Role'} — ${exp.company || 'Company'}`, { continued: true });
      doc.font('Helvetica').fontSize(9).fillColor(muted).text(`   ${exp.duration || ''}`, { align: 'right' });
      if (exp.responsibilities) {
        doc.font('Helvetica').fontSize(9.2).fillColor('#334155').text(exp.responsibilities, { lineGap: 1.5 });
      }
    });
  }

  // Projects
  if (Array.isArray(resumeData.projects) && resumeData.projects.length > 0) {
    drawSectionHeading('Projects');
    resumeData.projects.forEach((proj, idx) => {
      if (idx > 0) doc.moveDown(0.45);
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#0F172A').text(proj.name || 'Project');
      if (Array.isArray(proj.technologies) && proj.technologies.length > 0) {
        doc.font('Helvetica-Oblique').fontSize(8.5).fillColor(accent).text(proj.technologies.join(' • '));
      }
      if (proj.description) {
        doc.font('Helvetica').fontSize(9.2).fillColor('#334155').text(proj.description, { lineGap: 1.5 });
      }
      const links = [proj.githubUrl, proj.liveDemoUrl].filter(Boolean);
      if (links.length) {
        doc.font('Helvetica').fontSize(8.2).fillColor(muted).text(links.join('  |  '));
      }
    });
  }

  // Education
  if (Array.isArray(resumeData.education) && resumeData.education.length > 0) {
    drawSectionHeading('Education');
    resumeData.education.forEach((edu, idx) => {
      if (idx > 0) doc.moveDown(0.35);
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#0F172A').text(edu.degree || 'Degree', { continued: true });
      doc.font('Helvetica').fontSize(9).fillColor(muted).text(`   ${edu.graduationYear || ''}`, { align: 'right' });
      const school = [edu.college, edu.university, edu.cgpa ? `CGPA: ${edu.cgpa}` : ''].filter(Boolean).join(' • ');
      if (school) doc.font('Helvetica').fontSize(9.2).fillColor('#334155').text(school);
      if (edu.achievements) doc.font('Helvetica').fontSize(8.8).fillColor(muted).text(edu.achievements);
    });
  }

  // Certifications & Achievements
  if (Array.isArray(resumeData.certifications) && resumeData.certifications.length > 0) {
    drawSectionHeading('Certifications');
    resumeData.certifications.forEach((cert) => {
      doc.font('Helvetica-Bold').fontSize(9.2).fillColor('#0F172A').text(`• ${cert.name}`, { continued: true });
      doc.font('Helvetica').fontSize(9).fillColor(muted).text(` — ${cert.issuingOrganization} (${cert.date})`);
    });
  }

  if (Array.isArray(resumeData.achievements) && resumeData.achievements.length > 0) {
    drawSectionHeading('Achievements & Leadership');
    resumeData.achievements.forEach((ach) => {
      doc.font('Helvetica').fontSize(9.2).fillColor('#334155').text(`• ${ach.title}${ach.description ? ` — ${ach.description}` : ''}`);
    });
  }

  // Footer
  doc.moveDown(1);
  doc.strokeColor(lineCol).lineWidth(0.5).moveTo(48, doc.page.height - 38).lineTo(doc.page.width - 48, doc.page.height - 38).stroke();
  doc.font('Helvetica').fontSize(7.5).fillColor('#94A3B8').text('Generated with PORTIFY', 48, doc.page.height - 30, { align: 'center' });

  doc.end();
  return doc;
}

module.exports = { buildResumePdfStream };
