function Dashboard() {
  return (
    <div className="dashboard">
      <h1>Employee Performance Dashboard</h1>
      <p>Track employee performance, development plans, skills and training.</p>

      <div className="cards">
        <div className="card">
          <h3>Total Employees</h3>
          <p>24</p>
        </div>

        <div className="card">
          <h3>High Performers</h3>
          <p>8</p>
        </div>

        <div className="card">
          <h3>Skill Gaps</h3>
          <p>5</p>
        </div>

        <div className="card">
          <h3>Training Completed</h3>
          <p>16</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;