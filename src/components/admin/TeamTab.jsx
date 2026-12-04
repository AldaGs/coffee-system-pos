import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { getRole, ROLES } from '../../utils/cashierRoles';
import InfoTip from '../shared/InfoTip';

// Visual styling for each role badge. Kept here so TeamTab is the single
// place that decides "what does a manager look like vs. an admin."
const ROLE_STYLES = {
  admin:    { bg: 'rgba(155, 89, 182, 0.10)', fg: '#9b59b6', border: 'rgba(155, 89, 182, 0.20)' },
  manager:  { bg: 'rgba(241, 196, 15, 0.10)', fg: '#b8860b', border: 'rgba(241, 196, 15, 0.25)' },
  employee: { bg: 'rgba(52, 152, 219, 0.10)', fg: '#3498db', border: 'rgba(52, 152, 219, 0.20)' },
};

function TeamTab({ newCashier, setNewCashier, handleAddCashier, cashiers, handleDeleteCashier }) {
  const { t } = useTranslation();

  return (
    <div className="admin-section fade-in">
      <div className="admin-section-header" style={{ marginBottom: '40px' }}>
        <h1 className="ui-text-main ui-fs-2xl ui-fw-heavy" style={{ margin: 0 }}>{t('team.title')}{' '}<InfoTip text={t('pageInfo.team')} section="team" /></h1>
        <p className="ui-text-muted ui-fs-lg" style={{ margin: '4px 0 0 0' }}>{t('team.subtitle')}</p>
      </div>

      <div className="admin-grid-responsive ui-gap-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', alignItems: 'flex-start' }}>

        {/* ADD MEMBER FORM */}
        <div className="ui-card ui-stack ui-gap-7">
          <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ margin: 0 }}>
            <Icon icon="lucide:user-plus" style={{ color: 'var(--brand-color)' }} />
            {t('team.addTitle') || 'Add Team Member'}
          </h3>

          <div className="ui-stack ui-gap-5">
            <div className="ui-stack ui-gap-3">
              <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('team.labelName')}</label>
              <input
                type="text"
                placeholder={t('team.labelName')}
                value={newCashier.name}
                onChange={(e) => setNewCashier({ ...newCashier, name: e.target.value })}
                className="ui-border ui-r-md ui-text-main ui-fw-bold" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
              />
            </div>

            <div className="ui-stack ui-gap-3">
              <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('team.labelPin')}</label>
              <div style={{ position: 'relative' }}>
                <Icon icon="lucide:key-round" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  maxLength="4"
                  placeholder={t('team.labelPin')}
                  value={newCashier.pin}
                  onChange={(e) => setNewCashier({ ...newCashier, pin: e.target.value.replace(/\D/g, '') })}
                  className="ui-border ui-r-md ui-text-main ui-fs-lg ui-fw-bold" style={{ width: '100%', padding: '14px 14px 14px 42px', background: 'var(--bg-main)', outline: 'none', letterSpacing: '8px', boxSizing: 'border-box' }}
                />
              </div>
              <small className="ui-text-muted">{t('team.pinHelp')}</small>
            </div>

            <div className="ui-stack ui-gap-3">
              <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('team.labelRole') || 'Role'}</label>
              <select
                value={newCashier.role || ROLES.EMPLOYEE}
                onChange={(e) => setNewCashier({ ...newCashier, role: e.target.value })}
                className="ui-border ui-r-md ui-text-main ui-fw-bold" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
              >
                <option value={ROLES.EMPLOYEE}>{t('team.role.employee') || 'Employee'}</option>
                <option value={ROLES.MANAGER}>{t('team.role.manager') || 'Manager'}</option>
                <option value={ROLES.ADMIN}>{t('team.role.admin') || 'Admin'}</option>
              </select>
              <small className="ui-text-muted">{t('team.roleHelp')}{' '}<InfoTip text={t('team.roleInfo')} section="team" /></small>
            </div>

            <button onClick={handleAddCashier} className="ui-r-lg ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable" style={{ padding: '16px', background: 'var(--brand-color)', color: 'white', border: 'none', marginTop: '8px', boxShadow: '0 8px 20px rgba(52, 152, 219, 0.2)' }}>
              <Icon icon="lucide:plus" />
              {t('team.btnAdd')}
            </button>
          </div>
        </div>

        {/* TEAM LIST TABLE */}
        <div className="ui-card">
          <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, marginBottom: '24px' }}>
            <Icon icon="lucide:users" style={{ color: 'var(--brand-color)' }} />
            {t('team.listTitle') || 'Team List'}
          </h3>

          <div style={{ overflowX: 'auto' }}>
            <table className="card-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead className="ui-text-muted ui-fs-sm" style={{ background: 'var(--bg-main)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                <tr>
                  <th style={{ padding: '16px' }}>{t('team.labelName')}</th>
                  <th style={{ padding: '16px' }}>{t('team.labelRole') || 'Role'}</th>
                  <th style={{ padding: '16px', textAlign: 'right' }}>{t('team.colActions')}</th>
                </tr>
              </thead>
              <tbody className="ui-text-main">
                {cashiers.map(member => (
                  <tr key={member.id} className="ui-sep-b">
                    <td className="ui-fw-bold" style={{ padding: '16px' }} data-label={t('team.colName')}>
                      <div className="ui-row ui-gap-4">
                        <div className="ui-r-round ui-border ui-center ui-text-brand ui-fs-sm ui-fw-heavy" style={{ width: '32px', height: '32px', background: 'var(--bg-main)' }}>
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        {member.name}
                      </div>
                    </td>
                    <td style={{ padding: '16px' }} data-label={t('team.colRole') || 'Role'}>
                      {(() => {
                        const role = getRole(member);
                        const s = ROLE_STYLES[role] || ROLE_STYLES.employee;
                        return (
                          <span className="ui-r-xl ui-fs-xs ui-fw-heavy" style={{
                            padding: '4px 10px',
                            textTransform: 'uppercase',
                            background: s.bg,
                            color: s.fg,
                            border: `1px solid ${s.border}`
                          }}>
                            {t(`team.role.${role}`) || role}
                          </span>
                        );
                      })()}
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }} data-label={t('team.colActions')}>
                      <button
                        onClick={() => handleDeleteCashier(member.id)}
                        className="ui-r-md ui-clickable" style={{ background: 'rgba(231, 76, 60, 0.05)', border: 'none', color: '#e74c3c', padding: '8px', transition: 'all 0.2s' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(231, 76, 60, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(231, 76, 60, 0.05)'}
                      >
                        <Icon icon="lucide:trash-2" style={{ fontSize: '1.1rem' }} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default TeamTab;