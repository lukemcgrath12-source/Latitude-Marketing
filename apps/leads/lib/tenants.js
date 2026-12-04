const { tenants } = require('../tenants.json');
const byId = Object.fromEntries(tenants.map(t => [t.id, t]));
const byKey = Object.fromEntries(tenants.map(t => [t.intakeKey, t]));
module.exports = { tenants, byId, byKey };
