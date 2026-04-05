import React from 'react'

// const Progress = ({progress,status}) => {
//     const getColor=()=>{
//             switch (status) {
//               case "In Progress":
//                 return "text-cyan-500 bg-cyan-50 border-cyan-500/10";
//               case "Completed":
//                 return "text-lime-500 bg-lime-50 border-lime-500/10";
//                  default:
//                 return "text-violet-500 bg-violet-50 border-violet-500/10";
//             }
//           };
//   return (
//     <div className='w-full bg-gray-200 rounded-full h-1.5'>
//         <div className={`${getColor()} h-1.5 rounded-full text-center text-xs font-medium`} style={{width:`${progress}%`}}></div>
      
//     </div>
//   )
// }

const Progress = ({ progress = 0, status }) => {
  const getColor = () => {
    switch (status) {
      case "In Progress":
        return "bg-cyan-500";
      case "Completed":
        return "bg-lime-500";
      default:
        return "bg-violet-500";
    }
  };

  return (
    <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
      <div
        className={`${getColor()} h-1.5 rounded-full transition-all duration-300`}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};

export default Progress;

