import { Doughnut } from 'react-chartjs-2';
import './charts';

const colors = ['#54d0ff', '#5efcb0', '#ffbf63', '#ff7a8a', '#c084fc'];

export default function AdTypeChart({ breakdown }) {
  const data = {
    labels: breakdown.map((row) => row.creative_type),
    datasets: [
      {
        data: breakdown.map((row) => row.ads_count),
        backgroundColor: breakdown.map((_, index) => colors[index % colors.length]),
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#cbd5e1', boxWidth: 14 },
      },
    },
  };

  return (
    <div className="h-72">
      <Doughnut data={data} options={options} />
    </div>
  );
}
