import React, { useEffect, useState } from 'react'
import { toast } from "react-toastify";
import DashboardLayout from '../../components/layouts/DashboardLayout'
import { useLocation, useNavigate } from 'react-router-dom'
import { PRIORITY_DATA } from '../../utils/data';
import SelectDropdown from '../../components/Inputs/SelectDropdown';
import SelectUsers from '../../components/Inputs/SelectUsers';
import TodoListInput from '../../components/Inputs/TodoListInput';
import AddAttachmentsInput from '../../components/Inputs/AddAttachmentsInput';
import { LuTrash2 } from 'react-icons/lu';
import { API_PATHS } from '../../utils/apiPaths';
import axiosInstance from '../../utils/axiosInstance';
import moment from 'moment';
import Modal from '../../components/layouts/Modal';
import DeleteAlert from '../../components/layouts/DeleteAlert';

const CreateTask = () => {
  const location =useLocation();
  const{taskId}=location.state||{};
  const navigate=useNavigate();

  const[taskData,setTaskData]=useState({
    title:"",
    description:"",
    priority:"Low",
    dueDate:"",
    assignedTo:[],
    todoChecklist:[],
    attachments:[],
  });

  const [currentTask,setCurrentTask]=useState(null);
  const[error,setError]=useState("");
  const [loading,setLoading]=useState(false);
  const [openDeleteAlert,setOpenDeleteAlert]=useState(false);

  const handleValueChange=(key,value)=>{
    setTaskData((prevData)=>({...prevData,[key]:value}));
  };

  const clearData=()=>{
    // resetForm
    setTaskData({
      title:"",
    description:"",
    priority:"Low",
    dueDate:"",
    assignedTo:[],
    todoChecklist:[],
    attachments:[],
    });
  };

  // create Task
  // const createTask=async()=>{
  //   setLoading(true);
  //   try {
  //     const todoList = taskData.todoChecklist?.map((item)=>({
  //       text:item,
  //       completed:false,
  //     }));
  //     const response=await axiosInstance.post(API_PATHS.TASKS.CREATE_TASK,{
  //       ...taskData,
  //       dueDate:new Date(taskData.dueDate).toISOString(),
  //       todoChecklist:todoList,
  //     });
  //     toast.success("Task Created Successfully");
  //     clearData();
  //   } catch (error) {
  //     console.error("Error creating task:",error);
  //      toast.error("Failed to create task");
  //     setLoading(false);
  //   }
  //     finally{
  //     setLoading(false);
  //     }
    
  // };
  const createTask = async () => {
  setLoading(true);
  try {
    const todoList = taskData.todoChecklist.map(item => ({
      text: item,
      completed: false,
    }));

  const payload = {
  ...taskData,
  status: "Pending",
  progress: 0,
  dueDate: taskData.dueDate
    ? new Date(taskData.dueDate).toISOString()
    : null,
  todoChecklist: todoList,
};


    console.log("FINAL PAYLOAD:", payload);

    await axiosInstance.post(API_PATHS.TASKS.CREATE_TASK, payload);

    toast.success("Task Created Successfully");
    clearData();
  } catch (error) {
    console.error("CREATE TASK ERROR:", error.response?.data || error);
    toast.error("Failed to create task");
  } finally {
    setLoading(false);
  }
};


  // update Task
//   const updateTask=async()=>{
//     setLoading(true);
//     try {
//       const todoList=taskData.todoChecklist?.map((item)=>{
//         const prevTodoChecklist=currentTask?.todoChecklist||[];
//         const matchedTask=prevTodoChecklist.find((task)=>task.text==item);
//         return{
//           text:item,
//           completed:matchedTask?matchedTask.completed:false,
//         };
//       });

//       const response=await axiosInstance.put(
//         API_PATHS.TASKS.UPDATE_TASK(taskId),
//         {
//           ...taskData,
//           dueDate:new Date(taskData.dueDate).toISOString(),
//           todoChecklist:todoList,
//         }
//       );
//       toast.success("Task Updated Sucessfully");
//     } catch (error) {
//   console.log("CREATE TASK ERROR FULL:", error);
//   console.log("STATUS:", error.response?.status);
//   console.log("BACKEND MESSAGE:", error.response?.data);
//   toast.error("Failed to create task");
//  setLoading(false);
//     }finally{
//       setLoading(false);
//     }
//   };
const updateTask = async () => {
  setLoading(true);
  try {
    const todoList = taskData.todoChecklist.map((item, index) => ({
      text: item,
      completed: currentTask?.todoChecklist?.[index]?.completed ?? false,
    }));

    await axiosInstance.put(
      API_PATHS.TASKS.UPDATE_TASK(taskId),
      {
        ...taskData,
        status: currentTask.status,
        progress: currentTask.progress,
        dueDate: new Date(taskData.dueDate).toISOString(),
        todoChecklist: todoList,
      }
    );

    toast.success("Task Updated Successfully");
    navigate("/admin/tasks");
  } catch (error) {
    toast.error("Failed to update task");
  } finally {
    setLoading(false);
  }
};

  // submit
  const handleSubmit=async()=>{
    setError(null);
    // Input validation
    if(!taskData.title.trim()){
      setError("Title is required.");
      return;
    }
     if(!taskData.description.trim()){
      setError("Description is required.");
      return;
    }
     if(!taskData.dueDate){
      setError("Due date is required.");
      return;
    }
     if(taskData.assignedTo?.length===0){
      setError("Task not assigned to any member");
      return;
    }
     if(taskData.todoChecklist?.length===0){
      setError("Add atleast one todo task");
      return;
    }
     if(taskId){
      updateTask();
      return;
    }
    createTask();
  };

  // getTask info byID
  const getTaskDetailsByID=async()=>{
    try {
      const response=await axiosInstance.get(
        API_PATHS.TASKS.GET_TASK_BY_ID(taskId)
      );
      if(response.data){
        const taskInfo=response.data;
        setCurrentTask(taskInfo);

        setTaskData((prevState)=>(
          {
            title:taskInfo.title,
            description:taskInfo.description,
            priority:taskInfo.priority,
            dueDate:taskInfo.dueDate
              ? moment(taskInfo.dueDate).format("YYYY-MM-DD")
              : null,

              assignedTo: Array.isArray(taskInfo.assignedTo)
    ? taskInfo.assignedTo.map(item => item?._id)
    : taskInfo.assignedTo
      ? [taskInfo.assignedTo._id || taskInfo.assignedTo]
      : [],
      todoChecklist:
               taskInfo?.todoChecklist?.map((item)=>item?.text)||[],
               attachments:taskInfo?.attachments||[],
          }));
      }
    } catch (error) {
      console.error("Error fetching users:",error);
      
    }
  };

  // Delete Task
  const deleteTask=async()=>{
    try{
      await axiosInstance.delete(API_PATHS.TASKS.DELETE_TASK(taskId));

      setOpenDeleteAlert(false);
      toast.success("Expense details deleted successfully");
      navigate('/admin/tasks')
    }catch(error){
      console.error("Error deleting expense:",
        error.response?.data?.message||error.message
      );
      
    }
  };
   useEffect(()=>{
  if (taskId) {
    getTaskDetailsByID(taskId);
  }
  return()=>{};
 },[taskId]);
  return (
    <DashboardLayout activeMenu="Create Task">
      <div className='mt-5'>
         <div className='grid grid-cols-1 md:grid-cols-4 mt-4'>
           <div className='form-card col-span-3'>
             <div className='flex items-center justify-between'>
               <h2 className='text-xl md:text-xl font-medium'>{taskId?"Updated Task": "Created Task"}</h2>
               {taskId&&(
                <button
                className='flex items-center gap-1.5 text-[13px] font-medium text-rose-500 bg-rose-50 rounded px-2 py-1 border-rose-100 hover:border-rose-300 cursor-pointer'
                onClick={()=> setOpenDeleteAlert(true)}
                >
                  <LuTrash2 className="text-base"/>Delete
                </button>
               )}
             </div>
              <div className='mt-4'>
                <label className='text-xs font-medium text-slate-600'>Task Title</label>
                <input
                placeholder='Create App UI'
                className='form-input'
                value={taskData.title}
                onChange={({target})=>handleValueChange("title",target.value)}
                />
              </div>

               <div className='mt-3'>
                <label className='text-xs font-medium text-slate-600'>Description</label>
                <textarea 
                 placeholder='Describe task'
                 className='form-input'
                 rows={4}
                 value={taskData.description}
                 onChange={({target})=>
                  handleValueChange("description",target.value)
                }
                ></textarea>
               </div>

               <div className='grid grid-cols-12 gap-4 mt-2'>
                <div className='col-span-6 md:col-span-4'>
                  <label className='text-xs font-medium text-slate-600'>Priority</label>
                  <SelectDropdown
                  options={PRIORITY_DATA}
                  value={taskData.priority}
                  onChange={(value)=>handleValueChange("priority",value)}
                  placeholder="Select Priority"
                  />
                </div>
                 <div className='col-span-6 md:col-span-4'>
                <label className='text-xs font-medium text-slate-600'>Due Date</label>
                <input
                 type="date"
                placeholder='Create App UI'
                className='form-input'
                value={taskData.dueDate}
                onChange={({target})=>handleValueChange("dueDate",target.value)}
                />
              </div>
              <div className='col-span-12 md:col-span-3'>
                <label className='text-xs font-medium text-slate-600'>Assign To</label>
                <SelectUsers
                SelectedUsers={taskData.assignedTo}
                setSelectedUsers={(value)=>{
                  handleValueChange("assignedTo",value)
                }}/>
              </div>
               </div>
               
                 <div className='mt-3'>
                  <label className='text-xs font-medium text-slate-600'>TODO Checklist</label>
                  <TodoListInput
                  todoList={taskData?.todoChecklist}
                  setTodoList={(value)=>handleValueChange("todoChecklist",value)}
                  />
                 </div>

                 <div className='mt-3'>
                  <label className='text-xs font-medium text-slate-600'>Add Attachments</label>

                  <AddAttachmentsInput 
                   attachments={taskData?.attachments}
                   setAttachments={(value)=>handleValueChange("attachments",value)}
                  />
                 </div>


                {error &&(
                  <p className="test-xs font-medium text-red-500 mt-5">{error}</p>
                )}
               <div className="flex justify-end mt-7">
                <button 
                className="add-btn"
                onClick={handleSubmit}
                disabled={loading}
                >
                  {taskId?"UPDATED TASK":"CREATED TASK"}
                </button>
               </div>
           </div>
         </div>
      </div>

     <Modal
     isOpen={openDeleteAlert}
     onClose={()=>setOpenDeleteAlert(false)}
     title="Delete Task"
     >
      <DeleteAlert
      content="Are you sure you want to delete this task?"
      onDelete={()=>deleteTask()}
      />
     </Modal>

    </DashboardLayout>
  )
}

export default CreateTask
