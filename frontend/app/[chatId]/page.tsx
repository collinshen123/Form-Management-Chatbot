"use client"

import { fetcher } from "@/utils/fetcher";
import { useEffect, useState } from "react";
import useSWR from "swr";

function ToolCallComponent({ message }: { message: any }) {
  if (message.tool_calls) {
    return message.tool_calls.map((s: any, i: number) => {
      return (
        <div
          key={`tool_call_${i}`}
          className={`max-w-md py-2 px-3 text-sm rounded-lg self-end bg-white border border-blue-950 shadow`}
        >
          Calling function <span className="font-mono">{s.function.name}</span>
          <p className="whitespace-pre-wrap font-mono text-sm">{s.function.arguments}</p>
        </div>
      );
    });
  }
}

function ToolResponseComponent({ message }: { message: any }) {
  return <div
    className={`max-w-md py-2 px-3 text-sm rounded-lg self-end bg-white border border-blue-950 shadow`}
  >
    <div className="whitespace-pre-wrap font-mono text-sm">{message.content}</div>
  </div>;
}

function OpenAIConversationDisplay({ messages }: { messages: any[] }) {

  return <div className="space-y-2 flex flex-col pb-4 px-2 overflow-y-scroll">
    {messages.map((s: any, i: number) => {
      if (s.role == "user") {
        return (
          <div
            key={`message_${i}`}
            className={`max-w-md py-2 px-3 text-sm flex items-center rounded-lg shadow self-start bg-red-950 text-white`}
          >
            <div>{s.content}</div>
          </div>
        );
      }
      if (s.role == "assistant") {
        if (s.tool_calls) {
          return <ToolCallComponent message={s} key={`message_${i}`} />;
        }
        return (
          <div
            key={`message_${i}`}
            className={`max-w-md py-2 px-3 text-sm rounded-lg shadow self-end bg-blue-950 text-white`}
          >
            <div>{s.content}</div>
          </div>
        );
      }
      if (s.role == "tool") {
        return <ToolResponseComponent message={s} key={`message_${i}`} />;
      }

    })}
  </div>
}

function FormSubmissionDisplay({ forms }: { forms: any[] }) {
  if (!forms || forms.length === 0) {
    return null;
  }

  const [editingForm, setEditingForm] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone_number: "",
    status: null as number | null
  });

  const getStatusText = (status: number | null) => {
    if (status === 1) return "TO DO";
    if (status === 2) return "IN PROGRESS";
    if (status === 3) return "COMPLETED";
    return "None";
  };

  const handleEdit = (form: any) => {
    setEditingForm(form.id);
    setFormData({
      name: form.name,
      email: form.email,
      phone_number: form.phone_number,
      status: form.status
    });
  };

  const handleCancel = () => {
    setEditingForm(null);
  };

  const handleSave = async (formId: string) => {
    try {
      await fetch(`http://localhost:8000/form/${formId}`, {
        method: 'PUT',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData),
      });
      
      setEditingForm(null);
      // Refresh the data by reloading the page
      window.location.reload();
    } catch (error) {
      console.error("Error updating form:", error);
    }
  };

  const handleDelete = async (formId: string) => {
    if (confirm("Are you sure you want to delete this form?")) {
      try {
        await fetch(`http://localhost:8000/form/${formId}`, {
          method: 'DELETE',
        });
        
        // Refresh the data by reloading the page
        window.location.reload();
      } catch (error) {
        console.error("Error deleting form:", error);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "status" ? (value === "null" ? null : parseInt(value)) : value
    });
  };

  return (
    <div className="mt-4 border rounded-lg border-neutral-300 bg-white p-4 shadow">
      <h2 className="text-lg font-semibold mb-2">Interest Forms</h2>
      <div className="w-full text-sm text-left table">
        <div className="text-xs uppercase table-header-group">
          <div className="table-row">
            <div className="font-semibold table-cell px-3 py-3">Name</div>
            <div className="font-semibold table-cell px-3 py-3">Email</div>
            <div className="font-semibold table-cell px-3 py-3">Phone</div>
            <div className="font-semibold table-cell px-3 py-3">Status</div>
            <div className="font-semibold table-cell px-3 py-3">Actions</div>
          </div>
        </div>
        <div className="table-row-group">
          {forms.map((form) => (
            <div key={form.id} className="border-b table-row align-middle">
              {editingForm === form.id ? (
                <>
                  <div className="px-3 py-3 table-cell">
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full p-1 border rounded"
                    />
                  </div>
                  <div className="px-3 py-3 table-cell">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full p-1 border rounded"
                    />
                  </div>
                  <div className="px-3 py-3 table-cell">
                    <input
                      type="text"
                      name="phone_number"
                      value={formData.phone_number}
                      onChange={handleChange}
                      className="w-full p-1 border rounded"
                    />
                  </div>
                  <div className="px-3 py-3 table-cell">
                    <select
                      name="status"
                      value={formData.status === null ? "null" : formData.status.toString()}
                      onChange={handleChange}
                      className="w-full p-1 border rounded"
                    >
                      <option value="null">None</option>
                      <option value="1">TO DO</option>
                      <option value="2">IN PROGRESS</option>
                      <option value="3">COMPLETED</option>
                    </select>
                  </div>
                  <div className="px-3 py-3 table-cell">
                    <button
                      onClick={() => handleSave(form.id)}
                      className="bg-green-500 text-white px-2 py-1 rounded mr-2"
                    >
                      Save
                    </button>
                    <button
                      onClick={handleCancel}
                      className="bg-gray-500 text-white px-2 py-1 rounded"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="px-3 py-3 table-cell">{form.name}</div>
                  <div className="px-3 py-3 table-cell">{form.email}</div>
                  <div className="px-3 py-3 table-cell">{form.phone_number}</div>
                  <div className="px-3 py-3 table-cell">{getStatusText(form.status)}</div>
                  <div className="px-3 py-3 table-cell">
                    <button
                      onClick={() => handleEdit(form)}
                      className="bg-blue-500 text-white px-2 py-1 rounded mr-2"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(form.id)}
                      className="bg-red-500 text-white px-2 py-1 rounded"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home({ params }: { params: { chatId: string } }) {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<any[]>([])
  const { data } = useSWR({url: `chat/${params.chatId}`}, fetcher)
  const { data: formData } = useSWR({url: `chat/${params.chatId}/forms`}, fetcher)

  useEffect(() => {
    if (data) {
        setMessages(data.messages)
    }
  }, [data])

  async function generateResponse() {
    if (!input) {
      return
    }

    const newMessages = [...messages, { "role": "user", "content": input }]
    setMessages(newMessages)
    setInput("")

    const data = {
      messages: newMessages
    }

    const resp = await fetch(`http://localhost:8000/chat/${params.chatId}`, {
      method: 'PUT',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data),
    })

    if (resp.ok) {
      const json = await resp.json()
      setMessages(json.messages)
    }

  }

  return (
    <main className="flex min-h-screen flex-col items-center space-y-4 p-24">
      <h1 className="text-xl font-semibold">Chat Window</h1>
      <div className="grow w-1/2 border border-gray-300 bg-gray-50 flex flex-col-reverse rounded-lg overflow-y-scroll">
        <OpenAIConversationDisplay messages={messages} />
      </div>
      <div className="flex w-1/2 space-x-2">
        <input type="text" onChange={(e) => setInput(e.target.value)} value={input} className="bg-gray-50 grow border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5" />
        <button onClick={() => generateResponse()} className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">Send</button>
      </div>
      
      {/* Display form submissions */}
      <div className="w-1/2">
        <FormSubmissionDisplay forms={formData || []} />
      </div>
    </main>
  );
}
