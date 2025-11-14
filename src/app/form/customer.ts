export const FormCustomer = {
	name:"Form Customer",
	form:[
		{
			"name":{
				"type":"text",
				"required":true,
				"label":"Nama"
			}
		},
		{
			"address":{
				"type":"textarea",
				"label":"Alamat"
			}
		},
		{
			"phone":{
				"type":"text",
				"required":true,
				"label":"Phone"
			}
		},
		{
			"active_flag":{
				"type":"select",
				"option":[{"title":"Active","value":"Y"},{"title":"Inactive","value":"N"}],
				"label":"Active ?"
			}
		}
	]
};