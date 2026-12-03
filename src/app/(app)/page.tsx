// src/app/page.tsx
'use client';

import React from 'react';
import Layout from '@/components/ui/Layout';
import BaseCard from '@/components/BaseCard';
import { useDashboardData } from '@/hooks/useDashBoardData';
import { SparklesIcon, DocumentTextIcon, TruckIcon, CheckCircleIcon, ArrowTopRightOnSquareIcon, ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/outline';
import { useLeads } from '@/hooks/useLeads';
import { Lead } from '@/lib/types';

const invoiceData = [
  { month: 'Jul 04', quotation: 25, approval: 18 },
  { month: 'Jul 05', quotation: 30, approval: 22 },
  { month: 'Jul 06', quotation: 20, approval: 15 },
  { month: 'Jul 07', quotation: 35, approval: 28 },
  { month: 'Jul 08', quotation: 28, approval: 20 },
  { month: 'Jul 09', quotation: 40, approval: 35 },
  { month: 'Jul 10', quotation: 32, approval: 25 },
];

const getStatusClasses = (status: string) => {
  switch (status) {
    case 'New': return 'bg-blue-info text-white';
    case 'Contacted': return 'bg-accent-secondary text-white';
    case 'Qualified': return 'bg-green-status text-white';
    case 'Unqualified': return 'bg-red-status text-white';
    case 'Closed': return 'bg-gray-500 text-white';
    default: return 'bg-text-muted text-white';
  }
};

const StatCard: React.FC<{
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative';
  description: string;
  subDescription: string;
  Icon: React.ElementType;
}> = ({ title, value, change, changeType, description, subDescription, Icon }) => {
  const ChangeIcon = changeType === 'positive' ? ArrowUpIcon : ArrowDownIcon;
  const changeColor = changeType === 'positive' ? 'to-white' : 'to-white'; 

  return (
    <BaseCard className="flex flex-col p-5 relative overflow-hidden">
      <div className="absolute top-3 right-3 text-text-muted">
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-text-muted text-sm font-medium mb-1">{title}</div>
      <div className="flex items-end justify-between mb-3">
        <p className={`text-3xl font-bold ${title === 'Total Leads' ? 'to-white' :
                                           title === 'Spend' ? 'to-white' :
                                           title === 'Invoices' ? 'to-white' :
                                           'to-white'}`}>{value}</p>
        <div className={`flex items-center text-xs font-semibold ${changeColor}`}>
          <ChangeIcon className="h-3 w-3 mr-0.5" />
          {change}
        </div>
      </div>
      <p className="text-text-secondary text-xs">{description}</p>
      <p className="text-text-muted text-xs mt-0.5">{subDescription}</p>
    </BaseCard>
  );
};


export default function DashboardPage() {
  const { stats, leadCounter, loading, error } = useDashboardData();
  const { leads, loading: leadsLoading, error: leadsError } = useLeads();

  if (loading || leadsLoading) return <Layout title="Dashboard"><div className="text-center text-text-primary">Chargement du Dashboard...</div></Layout>;
  if (error || leadsError) return <Layout title="Dashboard"><div className="text-center text-red-status">Erreur: {error || leadsError}</div></Layout>;

  // Données fictives pour le graphique en beignet (Leads Status)
  const acceptedLeads = 675;
  const rejectedLeads = 225;
  const pendingLeads = 225;
  const totalLeads = acceptedLeads + rejectedLeads + pendingLeads;

  // Calcul des pourcentages pour le conic-gradient
  const acceptedPercentage = (acceptedLeads / totalLeads) * 100;
  const rejectedPercentage = (rejectedLeads / totalLeads) * 100;
  const pendingPercentage = (pendingLeads / totalLeads) * 100;

  const blueShade1 = 'rgb(30, 144, 255)';
  const blueShade2 = 'rgb(65, 105, 225)';
  const blueShade3 = 'rgb(100, 149, 237)';

  const conicGradientStyle = {
    background: `conic-gradient(
      ${blueShade1} 0% ${acceptedPercentage}%,
      ${blueShade2} ${acceptedPercentage}% ${acceptedPercentage + pendingPercentage}%,
      ${blueShade3} ${acceptedPercentage + pendingPercentage}% 100%
    )`,
  };

  // Données fictives pour les prochains rendez-vous
  const nextAppointments = [
    { date: '05 Juil.', time: '14:00', name: 'Marie Dubois' },
    { date: '07 Juil.', time: '10:30', name: 'Jean Dupont' },
    { date: '10 Juil.', time: '16:00', name: 'Sophie Martin' },
  ];

  // Sélectionne et formate les 4 derniers leads
  const recentLeads = leads.slice(0, 4);

  return (
    <Layout title="Dashboard">
      <div className="space-y-3 ">

        {/* Section 1: Statistic Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Card 1: Total Leads */}
          <StatCard
            title="Total Leads"
            value={`${leadCounter?.total_leads || 0}`}
            change="+5%"
            changeType="positive"
            description={`Processed: ${leadCounter?.processed_leads || 0}`}
            subDescription="Overall Lead Count"
            Icon={ArrowTopRightOnSquareIcon}
          />
          {/* Card 2: Spend */}
          <StatCard
            title="Spend"
            value={`${stats?.total_leads || 0}`}
            change="-2.5%"
            changeType="negative"
            description="Monthly Expenses"
            subDescription="Cost of operations"
            Icon={ArrowTopRightOnSquareIcon}
          />
          {/* Card 3: Invoices */}
          <StatCard
            title="Invoices"
            value={`${stats?.total_leads || 0}`}
            change="+8%"
            changeType="positive"
            description="Pending Invoices"
            subDescription="Overall Invoice Count"
            Icon={ArrowTopRightOnSquareIcon}
          />
          {/* Card 4: PO Processed */}
          <StatCard
            title="PO Processed"
            value={`${stats?.processed_leads_count || 0}`}
            change="+10%"
            changeType="positive"
            description="Completed Orders"
            subDescription="Overall Invoice Count"
            Icon={ArrowTopRightOnSquareIcon}
          />
        </div>

        {/* Section 2: Booking vs Revenue Chart (SVG Area Chart) and Leads Status Donut Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Booking vs Revenue Chart (Simulated with SVG) */}
          <BaseCard className="min-h-[300px] flex flex-col lg:col-span-2">
            <div className="flex justify-between items-center mb-4 border-b border-border-soft pb-3">
              <h2 className="text-lg font-semibold text-text-highlight">Booking vs Revenue</h2>
              <div className="text-text-muted text-sm">Evolution over time</div>
              <div className="flex space-x-2">
                <button className="px-3 py-1 rounded-md bg-card-light text-text-muted text-xs hover:bg-accent-secondary hover:text-white transition-colors">Last 3 months</button>
                <button className="px-3 py-1 rounded-md bg-card-light text-text-muted text-xs hover:bg-accent-secondary hover:text-white transition-colors">Last 30 days</button>
                <button className="px-3 py-1 rounded-md bg-card-light text-text-muted text-xs hover:bg-accent-secondary hover:text-white transition-colors">Last 7 days</button>
              </div>
            </div>
            <div className="flex-1 w-full flex items-center justify-center px-4 relative overflow-hidden">
              <svg width="100%" height="100%" viewBox="0 0 800 200" preserveAspectRatio="none">
                {/* Dégradé de fond pour les zones (Booking) */}
                <defs>
                  <linearGradient id="bookingGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FB923C" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="revenueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines (horizontal) */}
                <line x1="0" y1="25" x2="800" y2="25" stroke="#444" strokeWidth="0.5" />
                <line x1="0" y1="50" x2="800" y2="50" stroke="#444" strokeWidth="0.5" />
                <line x1="0" y1="75" x2="800" y2="75" stroke="#444" strokeWidth="0.5" />
                <line x1="0" y1="100" x2="800" y2="100" stroke="#444" strokeWidth="0.5" />
                <line x1="0" y1="125" x2="800" y2="125" stroke="#444" strokeWidth="0.5" />
                <line x1="0" y1="150" x2="800" y2="150" stroke="#444" strokeWidth="0.5" />
                <line x1="0" y1="175" x2="800" y2="175" stroke="#444" strokeWidth="0.5" />

                {/* Y-axis labels */}
                <text x="780" y="190" textAnchor="end" fill="#A0A0A0" fontSize="10">0</text>
                <text x="780" y="155" textAnchor="end" fill="#A0A0A0" fontSize="10">50</text>
                <text x="780" y="120" textAnchor="end" fill="#A0A0A0" fontSize="10">100</text>
                <text x="780" y="85" textAnchor="end" fill="#A0A0A0" fontSize="10">150</text>
                <text x="780" y="50" textAnchor="end" fill="#A0A0A0" fontSize="10">200</text>

                {/* Booking Area Path (lower wave) */}
                <path
                  d="M0 150 C50 120, 100 170, 150 140 C200 110, 250 160, 300 130 C350 100, 400 150, 450 120 C500 90, 550 140, 600 110 C650 80, 700 130, 750 100 L750 200 L0 200 Z"
                  fill="url(#bookingGradient)"
                  stroke="#FB923C"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Revenue Area Path (upper wave) */}
                <path
                  d="M0 100 C50 70, 100 120, 150 90 C200 60, 250 110, 300 80 C350 50, 400 100, 450 70 C500 40, 550 90, 600 60 C650 30, 700 80, 750 50 L750 200 L0 200 Z"
                  fill="url(#revenueGradient)"
                  stroke="#3B82F6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Legend for the chart */}
            <div className="flex justify-center space-x-4 text-sm text-text-secondary mt-4 border-t border-border-soft pt-3">
                <span className="flex items-center"><span className="w-3 h-3 rounded-full bg-accent-orange-vivid mr-2"></span>Booking</span>
                <span className="flex items-center"><span className="w-3 h-3 rounded-full bg-accent-secondary mr-2"></span>Revenue</span>
            </div>
            {/* X-axis labels */}
            <div className="flex justify-between text-xs text-text-muted px-4 pt-2 border-t border-border-soft mt-auto">
              <span>Apr 7</span>
              <span>Apr 13</span>
              <span>Apr 19</span>
              <span>Apr 26</span>
              <span>May 2</span>
              <span>May 8</span>
              <span>May 14</span>
              <span>May 21</span>
              <span>May 28</span>
              <span>Jun 3</span>
              <span>Jun 9</span>
              <span>Jun 15</span>
              <span>Jun 22</span>
              <span>Jun 30</span>
            </div>
          </BaseCard>

          {/* Widget Leads Status - Donut Chart */}
          <BaseCard className="flex flex-col min-h-[300px] lg:col-span-1">
            <div className="flex justify-between items-center mb-4 border-b border-border-soft pb-3">
              <h2 className="text-lg font-semibold text-text-highlight">Leads Status</h2>
              <button className="p-2 rounded-full bg-card-light text-text-muted hover:text-accent-secondary hover:bg-card-light transition-colors">
                  <SparklesIcon className="h-3 w-3" />
              </button>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center px-4">
              {/* Donut Chart with conic-gradient for distinct slices */}
              <div
                className="relative w-32 h-32 rounded-full flex items-center justify-center shadow-md"
                style={conicGradientStyle}
              >
                <div className="w-24 h-24 rounded-full bg-card-dark flex flex-col items-center justify-center absolute z-10">
                  <span className="text-xl font-bold text-text-highlight">{totalLeads}</span>
                  <span className="text-sm text-text-muted">Leads</span>
                </div>
              </div>
            </div>
            {/* Legend */}
            <div className="mt-4 space-y-2 text-sm text-text-secondary px-4">
              <div className="flex justify-between">
                <span className="flex items-center"><span className={`w-3 h-3 rounded-full mr-2`} style={{ backgroundColor: blueShade1 }}></span>Accepted</span>
                <span>{acceptedLeads}</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center"><span className={`w-3 h-3 rounded-full mr-2`} style={{ backgroundColor: blueShade2 }}></span>Pending</span>
                <span>{pendingLeads}</span>
              </div>
              <div className="flex justify-between">
                <span className="flex items-center"><span className={`w-3 h-3 rounded-full mr-2`} style={{ backgroundColor: blueShade3 }}></span>Rejected</span>
                <span>{rejectedLeads}</span>
              </div>
            </div>
          </BaseCard>
        </div>

        {/* Section 3: Prochains Rendez-vous and Derniers Leads Tableau */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Carte Prochains Rendez-vous */}
          <BaseCard className="flex flex-col justify-between lg:col-span-1">
            <div className="flex justify-between items-center mb-4 border-b border-border-soft pb-3">
              <h2 className="text-lg font-semibold text-text-highlight">Prochains Rendez-vous</h2>
              <button className="p-2 rounded-full bg-card-light text-text-muted hover:text-accent-secondary hover:bg-card-light transition-colors">
                  <SparklesIcon className="h-5 w-5" />
              </button>
            </div>
            {/* Liste des rendez-vous */}
            <div className="flex-1 flex flex-col justify-center space-y-4 px-4">
              {nextAppointments.map((appointment, index) => (
                <div key={index} className="flex items-center space-x-3 py-3 rounded-lg to-white border border-border-soft shadow-inset-soft">
                  <div className="flex-shrink-0 text-center pl-2">
                    <p className="text-sm font-semibold to-white">{appointment.date.split(' ')[0]}</p>
                    <p className="text-xs text-text-muted">{appointment.date.split(' ')[1]}</p>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-text-base">{appointment.name}</p>
                    <p className="text-xs text-text-muted">{appointment.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </BaseCard>

          {/* Section Derniers Leads - Tableau */}
          <BaseCard className="flex flex-col lg:col-span-2">
            <div className="flex justify-between items-center mb-4 border-b border-border-soft pb-3">
              <h2 className="text-lg font-semibold text-text-highlight">Derniers Leads</h2>
              <button className="bg-card-light text-text-muted hover:text-accent-secondary px-4 py-2 rounded-lg text-sm shadow-inset-soft">
                Download
              </button>
            </div>
            {/* Tableau */}
            <div className="overflow-x-auto px-4">
              <table className="min-w-full text-left text-text-primary text-sm">
                <thead>
                  <tr className="border-b border-border-soft">
                    <th className="py-2 px-3 font-semibold text-text-muted">ID Lead</th>
                    <th className="py-2 px-3 font-semibold text-text-muted">Nom</th>
                    <th className="py-2 px-3 font-semibold text-text-muted">Email</th>
                    <th className="py-2 px-3 font-semibold text-text-muted">Date Ajout</th>
                    <th className="py-2 px-3 font-semibold text-text-muted">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.map((lead) => (
                    <tr key={lead.id} className="border-b border-border-soft last:border-b-0">
                      <td className="py-2 px-3">{lead.id}</td>
                      <td className="py-2 px-3">{lead.name}</td>
                      <td className="py-2 px-3">{lead.email}</td>
                      <td className="py-2 px-3">{new Date(lead.created_at).toLocaleDateString('fr-FR')}</td>
                      <td className="py-2 px-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusClasses(lead.status)}`}>
                          {lead.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </BaseCard>
        </div>
      </div>
    </Layout>
  );
}