import { Icon } from '@iconify/react';
import { useTranslation } from '../../hooks/useTranslation';
import { getRole, ROLES } from '../../utils/cashierRoles';
import InfoTip from '../shared/InfoTip';
import css from './TeamTab.module.css';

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
      <div className={`admin-section-header ${css.boxTitle}`}>
        <h1 className={`ui-text-main ui-fs-2xl ui-fw-heavy ${css.title}`}>{t('team.title')}{' '}<InfoTip text={t('pageInfo.team')} section="team" /></h1>
        <p className={`ui-text-muted ui-fs-lg ${css.subtitle}`}>{t('team.subtitle')}</p>
      </div>

      <div className={`admin-grid-responsive ui-gap-8 ${css.boxLabelName2}`}>

        {/* ADD MEMBER FORM */}
        <div className="ui-card ui-stack ui-gap-7">
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.title}`}>
            <Icon icon="lucide:user-plus" className={css.Icon} />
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
                className={`ui-border ui-r-md ui-text-main ui-fw-bold ${css.inputLabelName}`}
              />
            </div>

            <div className="ui-stack ui-gap-3">
              <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('team.labelPin')}</label>
              <div className={css.boxLabelPin}>
                <Icon icon="lucide:key-round" className={css.Icon2} />
                <input
                  type="password"
                  maxLength="4"
                  placeholder={t('team.labelPin')}
                  value={newCashier.pin}
                  onChange={(e) => setNewCashier({ ...newCashier, pin: e.target.value.replace(/\D/g, '') })}
                  className={`ui-border ui-r-md ui-text-main ui-fs-lg ui-fw-bold ${css.inputLabelPin}`}
                />
              </div>
              <small className="ui-text-muted">{t('team.pinHelp')}</small>
            </div>

            <div className="ui-stack ui-gap-3">
              <label className="ui-text-main ui-fs-sm ui-fw-bold">{t('team.labelRole') || 'Role'}</label>
              <select
                value={newCashier.role || ROLES.EMPLOYEE}
                onChange={(e) => setNewCashier({ ...newCashier, role: e.target.value })}
                className={`ui-border ui-r-md ui-text-main ui-fw-bold ${css.inputLabelName}`}
              >
                <option value={ROLES.EMPLOYEE}>{t('team.role.employee') || 'Employee'}</option>
                <option value={ROLES.MANAGER}>{t('team.role.manager') || 'Manager'}</option>
                <option value={ROLES.ADMIN}>{t('team.role.admin') || 'Admin'}</option>
              </select>
              <small className="ui-text-muted">{t('team.roleHelp')}{' '}<InfoTip text={t('team.roleInfo')} section="team" /></small>
            </div>

            <button onClick={handleAddCashier} className={`ui-r-lg ui-center ui-gap-4 ui-fs-lg ui-fw-heavy ui-clickable ${css.btnAdd}`}>
              <Icon icon="lucide:plus" />
              {t('team.btnAdd')}
            </button>
          </div>
        </div>

        {/* TEAM LIST TABLE */}
        <div className="ui-card">
          <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.listTitle}`}>
            <Icon icon="lucide:users" className={css.Icon} />
            {t('team.listTitle') || 'Team List'}
          </h3>

          <div className={css.boxLabelName}>
            <table className={`card-table ${css.tableLabelName}`}>
              <thead className={`ui-text-muted ui-fs-sm ${css.theadLabelName}`}>
                <tr>
                  <th className={css.labelName}>{t('team.labelName')}</th>
                  <th className={css.labelName}>{t('team.labelRole') || 'Role'}</th>
                  <th className={css.colActions}>{t('team.colActions')}</th>
                </tr>
              </thead>
              <tbody className="ui-text-main">
                {cashiers.map(member => (
                  <tr key={member.id} className="ui-sep-b">
                    <td className={`ui-fw-bold ${css.labelName}`} data-label={t('team.colName')}>
                      <div className="ui-row ui-gap-4">
                        <div className={`ui-r-round ui-border ui-center ui-text-brand ui-fs-sm ui-fw-heavy ${css.center}`}>
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        {member.name}
                      </div>
                    </td>
                    <td className={css.labelName} data-label={t('team.colRole') || 'Role'}>
                      {(() => {
                        const role = getRole(member);
                        const s = ROLE_STYLES[role] || ROLE_STYLES.employee;
                        return (
                          <span className={`ui-r-xl ui-fs-xs ui-fw-heavy ${css.text}`} style={{ background: s.bg, color: s.fg, border: `1px solid ${s.border}` }}>
                            {t(`team.role.${role}`) || role}
                          </span>
                        );
                      })()}
                    </td>
                    <td className={css.colActions} data-label={t('team.colActions')}>
                      <button
                        onClick={() => handleDeleteCashier(member.id)}
                        className={`ui-r-md ui-clickable ${css.btn}`}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(231, 76, 60, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(231, 76, 60, 0.05)'}
                      >
                        <Icon icon="lucide:trash-2" className={css.Icon3} />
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