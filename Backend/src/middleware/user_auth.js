const jwt = require('jsonwebtoken')
const { errorHandling } = require('./errorHandler')
require('dotenv').config()


exports.AdminAuthenticate = (req, res, next) => {
    req.user = {
        id: "admin123",
        role: "admin"
    };
    req.admin = "admin123"; // fake admin id
    next();
};

exports.AdminAuthorize = (req, res, next) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }
        next();
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: "Error in authorization" });
    }
};

exports.CoAuthenticate = (req, res, next) => {
    try {
        const token = req.headers["x-api-key"]
        const centre = req.body?.centre || req.query?.centre
        console.log(req.query)
        if (!centre) { return res.status(400).send({ status: false, msg: "center name must be present" }) }
        if (!token) { return res.status(400).send({ status: false, msg: "Token must be present" }) }
        const decodedToken = jwt.verify(token, process.env.CoordinatorTokenKey)

        if (centre != decodedToken.centre) { return res.status(400).send({ status: false, msg: "Unauthorized Coordinator Centre" }) }
        req.admin = decodedToken.adminId
        req.role = decodedToken.role
        next()
    }
    catch (e) { errorHandling(e, res) }

}

exports.COAuthorize = (req, res, next) => {
    try {
        const jwtadminId = req.admin
        const id = req.params.id
        const Typerole = req.role

        if (!id) return res.status(400).send({ status: false, msg: "id must be present" })
        if (id != jwtadminId) { return res.status(400).send({ status: false, msg: "Unauthorized Coordinator" }) }
        req.Typerole = Typerole
        next()
    }
    catch (e) { errorHandling(e, res) }

}

exports.teacherAuthenticate = (req, res, next) => {
    try {
        const token = req.headers["x-api-key"]
        const centre = req.body?.centre || req.query?.centre

        if (!token) { return res.status(400).send({ status: false, msg: "Token must be present" }) }
        const decodedToken = jwt.verify(token, process.env.TeacherTokenKey)
        if (centre != decodedToken.centre) { return res.status(400).send({ status: false, msg: "Unauthorized teacher Centre" }) }
        req.admin = decodedToken.adminId
        next()
    }
    catch (e) { errorHandling(e, res) }

}

exports.teacherAuthorize = (req, res, next) => {
    try {
        const jwtadminId = req.admin
        const id = req.params.id
        if (!id) return res.status(400).send({ status: false, msg: "id must be present" })
        console.log(id, jwtadminId)
        if (id != jwtadminId) { return res.status(400).send({ status: false, msg: "Unauthorized teacher" }) }

        next()
    }
    catch (e) { errorHandling(e, res) }

}

exports.MangerAuthenticate = (req, res, next) => {
    try {
        const token = req.headers["x-api-key"]
        const centre = req.body?.centre || req.query?.centre

        if (!token) { return res.status(400).send({ status: false, msg: "Token must be present" }) }
        const decodedToken = jwt.verify(token, process.env.ManagerTokenKey)
        if (centre != decodedToken.centre) { return res.status(400).send({ status: false, msg: "Unauthorized Coordinator Centre" }) }
        req.admin = decodedToken.adminId
        next()
    }
    catch (e) { errorHandling(e, res) }

}

exports.MangerAuthorize = (req, res, next) => {
    try {
        const jwtadminId = req.admin
        const id = req.params.id

        if (!id) return res.status(400).send({ status: false, msg: "id must be present" })
        if (id != jwtadminId) { return res.status(400).send({ status: false, msg: "Unauthorized Coordinator" }) }

        next()
    }
    catch (e) { errorHandling(e, res) }

}