import { useState, useEffect } from "react";
import API from "./api";

function App() {
  const [url, setUrl] = useState("");
  const [short, setShort] = useState("");
  const [links, setLinks] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const [stats, setStats] = useState({
    totalLinks: 0,
    totalClicks: 0,
    totalUsers: 0,
  });

  const fetchStats = async () => {
    try {
      const res = await API.get("/stats");
      setStats({
        totalLinks: res.data.totalLinks,
        totalClicks: res.data.totalClicks,
        totalUsers: res.data.totalUsers,
      });
    } catch (err) {
      console.error("Stats error:", err.message);
    }
  };

  const fetchLinks = async () => {
    try {
      const res = await API.get("/links");
      setLinks(res.data);
    } catch (err) {
      console.error("Links error:", err.message);
    }
  };

  useEffect(() => {
    fetchLinks();
    fetchStats();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/links/shorten", { original_url: url });
      const shortLink = `http://localhost:5000/api/links/${res.data.short_code}`;
      setShort(shortLink);
      setUrl("");
      fetchLinks();
      fetchStats();
    } catch (err) {
      console.error("Shorten error:", err.message);
    }
  };

  const itemsPerPage = 10;
  const [currentPage, setCurrentPage] = useState(1);

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = links.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(links.length / itemsPerPage);

  return (
    <div className="d-flex flex-column min-vh-100">
      <div
        className="container py-4 bg-info-subtle flex-grow-1"
        style={{ maxWidth: "700px" }}
      >
        <h1 className="mb-4 text-primary fw-bold text-center">RÚT GỌN LINK</h1>
        <form
          onSubmit={handleSubmit}
          className="d-flex gap-2 mb-4 justify-content-center"
        >
          <input
            className="form-control"
            type="url"
            placeholder="Nhập link..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary">
            Rút gọn
          </button>
        </form>

        {short && (
          <p>
            Link rút gọn:{" "}
            <a href={short} target="_blank" rel="noopener noreferrer">
              {short}
            </a>
          </p>
        )}

        <div className="mt-4 d-flex flex-column gap-3">
          {currentItems.map((link) => (
            <div
              key={link.id}
              className="card p-3 shadow-sm d-flex flex-row align-items-center justify-content-between"
            >
              <div>
                <a
                  href={`http://localhost:5000/api/links/${link.short_code}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fw-bold text-decoration-none"
                >
                  {`http://localhost:5000/api/links/${link.short_code}`}
                </a>
                <div className="text-muted small mt-1">
                  {link.original_url.length > 35
                    ? link.original_url.slice(0, 35) + "..."
                    : link.original_url}
                </div>
                <span className="badge bg-primary mt-2">
                  {link.clicks || 0} lượt click
                </span>
              </div>

              <button
                className={`btn ${
                  copiedId === link.short_code
                    ? "btn-success"
                    : "btn-outline-secondary"
                }`}
                onClick={() => {
                  navigator.clipboard.writeText(
                    `http://localhost:5000/api/links/${link.short_code}`
                  );
                  setCopiedId(link.short_code);
                  setTimeout(() => setCopiedId(null), 2000);
                }}
              >
                {copiedId === link.short_code ? "Copied" : "Copy"}
              </button>
            </div>
          ))}
        </div>

        {/* Phân trang */}
        <div className="d-flex justify-content-center mt-4 gap-2">
          <button
            className="btn btn-outline-primary"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Previous
          </button>

          {[...Array(totalPages)].map((_, idx) => (
            <button
              key={idx}
              className={`btn ${
                currentPage === idx + 1 ? "btn-primary" : "btn-outline-primary"
              }`}
              onClick={() => setCurrentPage(idx + 1)}
            >
              {idx + 1}
            </button>
          ))}

          <button
            className="btn btn-outline-primary"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </div>

      <div className="d-flex justify-content-around bg-info p-4 shadow-sm">
        <div className="text-center">
          <h5 className="mb-3">Tổng link</h5>
          <span className="fw-bold">{stats.totalLinks}</span>
        </div>
        <div className="text-center">
          <h5 className="mb-3">Tổng lượt click</h5>
          <span className="fw-bold">{stats.totalClicks}</span>
        </div>
        <div className="text-center">
          <h5 className="mb-3">Tổng người ghé</h5>
          <span className="fw-bold">{stats.totalUsers}</span>
        </div>
      </div>
    </div>
  );
}

export default App;
