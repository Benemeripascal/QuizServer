const Quiz = require("../Scheme/QuizScheme");

const getExams = async (req, res)=>{
        try {
            const subjects = await Quiz.find().select(
              "-__v -createdAt -updatedAt",
            );
            return res.status(200).json({
              sent: true,
              message: "Subject retrived successfully",
              subjects,
            });
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                sent:false,
                message:"unable to retrive subjects"
            })
            
        }
}

module.exports = getExams