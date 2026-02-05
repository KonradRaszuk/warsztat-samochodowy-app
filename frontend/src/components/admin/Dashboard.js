import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, Grid, Card, CardContent, CardActions, Button, CircularProgress
} from '@mui/material';
import { CalendarMonth, Build, Settings, Star, AttachMoney } from '@mui/icons-material';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

function Dashboard() {
  const [stats, setStats] = useState({
    todayBookings: 0,
    pendingBookings: 0,
    totalServices: 0,
    averageRating: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    Promise.all([
      api.get('/bookings', { params: { dateFrom: todayStr, dateTo: todayStr } }),
      api.get('/bookings', { params: { status: 'pending' } }),
      api.get('/services'),
      api.get('/reviews/stats'),
      api.get('/bookings'),
      api.get('/bookings/revenue'),
    ]).then(([todayRes, pendingRes, servicesRes, reviewsRes, allRes, revenueRes]) => {
      setStats({
        todayBookings: todayRes.data.length,
        pendingBookings: pendingRes.data.length,
        totalServices: servicesRes.data.length,
        averageRating: reviewsRes.data.averageRating,
        totalRevenue: revenueRes.data.totalRevenue,
      });

      const days = [];
      const counts = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        days.push(d.toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric' }));
        counts.push(allRes.data.filter(b => b.createdAt && b.createdAt.startsWith(dateStr)).length);
      }

      setChartData({
        labels: days,
        datasets: [{
          label: 'Rezerwacje',
          data: counts,
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          fill: true,
          tension: 0.3,
        }],
      });

      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const cards = [
    { title: 'Rezerwacje', icon: <CalendarMonth sx={{ fontSize: 40 }} />, link: '/admin/bookings', color: '#6366f1',
      stat: `${stats.todayBookings} dziś`, substat: `${stats.pendingBookings} oczekujących` },
    { title: 'Usługi', icon: <Build sx={{ fontSize: 40 }} />, link: '/admin/services', color: '#22d3ee',
      stat: `${stats.totalServices} usług`, substat: 'Zarządzaj cennikiem' },
    { title: 'Ustawienia', icon: <Settings sx={{ fontSize: 40 }} />, link: '/admin/settings', color: '#f59e0b',
      stat: 'Godziny pracy', substat: 'Kalendarz i blokady' },
    { title: 'Opinie', icon: <Star sx={{ fontSize: 40 }} />, link: '/admin/reviews', color: '#22c55e',
      stat: stats.averageRating ? `${stats.averageRating.toFixed(1)} / 5` : 'Brak', substat: 'Moderacja opinii' },
    { title: 'Przychody', icon: <AttachMoney sx={{ fontSize: 40 }} />, link: '/admin/bookings', color: '#a78bfa',
      stat: `${stats.totalRevenue.toFixed(0)} zł`, substat: 'Łączne przychody' },
  ];

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Panel administracyjny</Typography>

      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ color: card.color, mr: 2 }}>{card.icon}</Box>
                  <Typography variant="h6">{card.title}</Typography>
                </Box>
                <Typography variant="h5" sx={{ color: card.color }}>{card.stat}</Typography>
                <Typography variant="body2" color="text.secondary">{card.substat}</Typography>
              </CardContent>
              <CardActions>
                <Button component={Link} to={card.link} size="small">Zarządzaj</Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {chartData && (
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Rezerwacje — ostatni tydzień</Typography>
            <Line data={chartData} options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
            }} />
          </CardContent>
        </Card>
      )}

      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Szybkie akcje</Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button component={Link} to="/admin/bookings" variant="contained" startIcon={<CalendarMonth />}>
              Zobacz wszystkie rezerwacje
            </Button>
            <Button component={Link} to="/admin/services" variant="outlined" startIcon={<Build />}>
              Dodaj nową usługę
            </Button>
            <Button component={Link} to="/admin/settings" variant="outlined" startIcon={<Settings />}>
              Zablokuj datę
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default Dashboard;
