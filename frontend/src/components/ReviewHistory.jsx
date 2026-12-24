
// import { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { getReviews } from '../services/api';
// import './ReviewHistory.css';

// function ReviewHistory() {
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(() => {
//   return !sessionStorage.getItem('recentReviews');
// });
//   const [error, setError] = useState('');
//   const [reviews, setReviews] = useState(() => {
//   const savedReviews = sessionStorage.getItem('recentReviews');
//   return savedReviews ? JSON.parse(savedReviews) : [];
// });

//   useEffect(() => {
//     async function fetchReviews() {
//       try {
//        const data = await getReviews();
// const updatedReviews = data.reviews || [];

// setReviews(updatedReviews);

// sessionStorage.setItem(
//   'recentReviews',
//   JSON.stringify(updatedReviews)
// );
// } catch (err) {
//   if (reviews.length === 0) {
//     setError(err.message);
//   }
// }finally {
//         setLoading(false);
//       }
//     }

//     fetchReviews();
//   }, []);

//   return (
//     <section className="review-history">
//       <div className="history-header">
//         <div>
//           <h3>Recent Review History</h3>
//           <p>Previously analyzed pull requests</p>
//         </div>

//         <button
//           className="history-view-btn"
//           onClick={() => navigate('/review-history')}
//         >
//           View All →
//         </button>
//       </div>

//       {loading && <p>Loading reviews...</p>}

//       {error && <p>{error}</p>}

//       {!loading && !error && reviews.length === 0 && (
//         <p>No reviews found.</p>
//       )}

//       {!loading && !error && reviews.length > 0 && (
//         <div className="history-table-wrapper">
//           <table className="history-table">
//             <thead>
//               <tr>
//                 <th>Repository</th>
//                 <th>Pull Request</th>
//                 <th>Date</th>
//                 <th>Issues</th>
//                 <th>Status</th>
//               </tr>
//             </thead>

//             <tbody>
//               {reviews.slice(0, 4).map((review) => (
//                 <tr key={review._id}>
//                   <td>{review.repository}</td>
//                   <td>#{review.pullRequestNumber}</td>
//                   <td>
//                     {new Date(review.createdAt).toLocaleDateString()}
//                   </td>
//                   <td>{review.issues?.length || 0}</td>
//                   <td>
//                     <span className="history-status completed">
//                       Completed
//                     </span>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </section>
//   );
// }
// export default ReviewHistory;


import { useNavigate } from 'react-router-dom';
import './ReviewHistory.css';

function ReviewHistory({ reviews = [] }) {
  const navigate = useNavigate();

  return (
    <section className="review-history">
      <div className="history-header">
        <div>
          <h3>Recent Review History</h3>
          <p>Previously analyzed pull requests</p>
        </div>

        <button
          className="history-view-btn"
          onClick={() => navigate('/review-history')}
        >
          View All →
        </button>
      </div>

      {reviews.length === 0 && (
        <p>No reviews found.</p>
      )}

      {reviews.length > 0 && (
        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Repository</th>
                <th>Pull Request</th>
                <th>Date</th>
                <th>Issues</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {reviews.slice(0, 4).map((review) => (
                <tr key={review._id}>
                  <td>{review.repository}</td>
                  <td>#{review.pullRequestNumber}</td>
                  <td>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </td>
                  <td>{review.issues?.length || 0}</td>
                  <td>
                    <span className="history-status completed">
                      Completed
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
export default ReviewHistory;