export const FormService = {
	name:"Form Service",
	form:[
			{
				"service_name":{
					"type":"text",
					"required":true,
					"label":"Service Name"
				}
			},
			{
				"service_code":{
					"type":"text",
					"required":true,
					"label":"Service Code"
				}
			},
			{
				"price":{
					"type":"number",
					"required":true,
					"label":"Price"
				}
			},
			{
				"duration":{
					"type":"number",
					"required":true,
					"label":"Duration"
				}
			},
			{
				"unit":{
					"type":"text",
					"required":true,
					"label":"Unit"
				}
			},
			{
				'is_active':{
					"type":"select",
					"label":"Active ?",
					"option":[
						{value:"Y", title:"Active"},
						{value:"N", title:"Inactive"}
					]
				},
			},
			{
				"remarks":{
					"type":"text",
					"required":true,
					"label":"Remark"
				}
			},
			{
				"outlet_id":{
					"type":"select",
					"label":"Outlet",
					"option":[]
				}
			}
	]
};